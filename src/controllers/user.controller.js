import { check } from 'express-validator';
import User from '../models/user.models.js';
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/err-Api.js';
import ApiResponse from '../utils/res-Api.js';
import { mailPasswordReset, mailVerification, sendMail } from '../utils/sendMail.js';
import crypto from 'crypto'


const  userRegistration = asyncHandler(
    async (req,res) => {
        
        const {email,username,fullName,password} = req.body;
        const avatar = req.file;

        const localPath = avatar?.path;
        const url = `http://localhost:7000/api/v1/users/register/${localPath}`;

       const existingUser = await User.findOne(
        {
            $or:[
            {email},
            {username}
        ]
        });


       if(existingUser)
       {
         if(existingUser?.username === username)
        {
          
            return res.status(409).json(
                
             new ApiError(409,"username already exist Please choose another")
            )
        }
        else{
           return res.status(409).json(
                new ApiError(409,"Email already exist Please choose another")
            ) 
        }

       }


        const user = await User.create({
            email,
            username,
            password,
            fullName,
            avatar:{
                url,
                localPath
            }
        });



        if(!user)
        {
            return res.status(500).json(
                new ApiError(500,{message:"something went wrong"})
            )
        }

        const newUser = await User.findOne({email}).select("-password")

      const  {hashedToken,unhashedToken,tokenExpiry}    = await newUser.generateExpiryToken();

      newUser.emailVerificationToken = hashedToken;
      newUser.emailVerificationTokenExpiry = tokenExpiry;

      await newUser.save();

     const verificationUrl =`${ process.env.BASE_URL}/users/verify?token=${unhashedToken}`;

     const mailGenContent = mailVerification(username,verificationUrl);

         
      await sendMail({
        email,
        subject:"Account verification",
        mailGenContent
    });


    res.status(201).json(
        new ApiResponse(201,newUser,'user register successfully')
    )

    }
)


// email verification 

const userEmailVerification = asyncHandler(
    async (req,res) => {
        
        const token = req.query.token;

        if(!token){
            return res.status(409).json(
                new ApiError(409,"Enter the token value in URL")
            )
        }

        // hast the user token 

        const hashedToken = crypto.createHash('sha256')
            .update(token).digest("hex");

        const user =  await User.findOne({
             $and:[{emailVerificationToken:hashedToken},{emailVerificationTokenExpiry:{$gt:Date.now()}}]
        }).select("-password")

        if(!user)
        {
            return res.status(404).json(
                new ApiError(404,'Verification time is expire')
            )
        }

        

        user.isEmailVerified = true;
        user.emailVerificationToken=null;
        user.emailVerificationTokenExpiry=null;

        await user.save();

        res.status(201).json(
            new ApiResponse(201,user,"user Verification successfully")
        )


    }
);

const userForgotPassword = asyncHandler( async (req,res) => {
    
    const {email} = req.body;
 
    //1 find user 
    const user = await User.findOne({email}).select("-password");

    if(!user){
        return res.status(404).json(
            new ApiError(404,"User not found With this Email ")
        )
    }
    //2 genrate token
    
 const {hashedToken,unhashedToken,tokenExpiry} =  await user.generateExpiryToken()
    
    // set token in db 
    user.forgotPasswordToken=hashedToken;
    user.forgotPasswordTokenExpiry=tokenExpiry;

     await user.save()
    // send mail

    const forgotURL = `${process.env.BASE_URL}/users/reset-password?token=${unhashedToken}`;

    const mailGenContent = mailPasswordReset(user.username,forgotURL)

    await sendMail({
        email,
        subject:"Account verification",
        mailGenContent
    });

    res.status(201).json(
        new ApiResponse(201,"",'email send successfully')
    )


});


const userResetPassword = asyncHandler(
    async (req,res) => {
        const token = req.query.token;
        const {password} = req.body;

        if(!token){
            return res.status(404).json(
                new ApiError(404,"token is required")
            )
        }


        const hashedToken = crypto.createHash('sha256')
        .update(token)
        .digest('hex')
      

        const user = await User.findOne({
            $and:[{forgotPasswordToken:hashedToken},{forgotPasswordTokenExpiry:{$gt:Date.now()}}]
        })

        if(!user)
        {
            return res.status(404).json(
                new ApiError(404,"token is expire")
            )
        }

        user.password = password;
        user.forgotPasswordToken = null;
        user.forgotPasswordTokenExpiry=null;

        await user.save();

        res.status(201).json(
            new ApiResponse(201,null,"password Change successfully")
        )

    }
)

const userLogin = asyncHandler(async ( req,res) => {
    //1 take data
    const {email,password} = req.body;

    
    // 2.find user in data base 
     const user  = await User.findOne({email});
    // 3.not found retun
    if(!user){
        return res.status(400).json(
            new ApiError(401,"Invalid email or password")
        )
    }
   
    // 3.match password 
        const isMatch = await user.isPasswordCorrect(password)
    // 4.if not match retun 
    if(!isMatch){
         return res.status(400).json(
            new ApiError(401,"Invalid email or password")
        )
    };

     // check user is verified
    if(!user.isEmailVerified){
        // send mail to user for verification and return 
    const  {hashedToken,unhashedToken,tokenExpiry}    = await user.generateExpiryToken();

      user.emailVerificationToken = hashedToken;
      user.emailVerificationTokenExpiry = tokenExpiry;

      await user.save();

     const verificationUrl =`${ process.env.BASE_URL}/users/verify?token=${unhashedToken}`;

     const mailGenContent = mailVerification(user.username,verificationUrl);

         
      await sendMail({
        email,
        subject:"Account verification",
        mailGenContent
    });

     return res.status(403).json(
        new ApiError(403,'email is not verified , check your email and verify it we send an email ')
     )
    }
    // 5.genrate access token , refresh token 
    const accessToken =  user.generateAccessToken();
    const refreshToken =  user.generateRefreshToken();
    // set toekn in cookie
    const cookieOptionAccess ={
       httpOnly:true,
       sameSite:"lax",
       maxAge:10*60*1000
    }
    const cookieOptionRefresh ={
       httpOnly:true,
       sameSite:"lax",
       maxAge:24*60*60*1000
    }
    res.cookie("ACCESS_TOKEN",accessToken,cookieOptionAccess);
    res.cookie("REFRESH_TOKEN",refreshToken,cookieOptionRefresh);
    // set refresh token in database 
    user.refreshToken=refreshToken;
    // save user 
    await user.save();
    // return res user login success
      
    res.status(201).json(
        new ApiResponse(201,user._id,"user Login sucessfully")
    )


})


const getProfile = asyncHandler(async (req,res) => {
   
 const {_id,email} = req.user;

     const user = await User.findById({
       _id
     }).select("-password").select("-refreshToken");

     if(!user)
     {
        return res.status(404).json(
            new ApiError(404,"User not found ")
        )
     }
   
     res.status(200).json(
        new ApiResponse(200,user,"you are the user")
     )



   

})


export {userRegistration,userEmailVerification,userForgotPassword,userResetPassword,userLogin,getProfile}