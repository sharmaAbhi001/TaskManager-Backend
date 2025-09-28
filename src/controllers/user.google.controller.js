import { JwksClient } from "jwks-rsa";
import asyncHandler from "../utils/asyncHandler.js"
import jwt from "jsonwebtoken";
import ApiError from "../utils/err-Api.js";
import ApiResponse from "../utils/res-Api.js"
import User from "../models/user.models.js"
import axios from "axios";
import { generateNonce,generateState } from "../utils/google.code.js";
// create a jwks client for google's certificate endpoint
const getJwksClient = () =>{
    return new JwksClient({
        jwksUri:process.env.GOOGLE_JWKS_URI,
        cache:true,
        rateLimit:true,
    })
}

// fuction to get the signing key for a given key ID
const getSigningKey =  async(kid) =>{
    const client = getJwksClient();
// get the singing key from the jwks client using  key id (kid)
    return new Promise((reslove,reject)=>{
        client.getSigningKey(kid,(err,key)=>{
            if(err){
                return reject(err)
            }
            const singingKey = key.getPublicKey();
            reslove(singingKey)
        });
    });

};

// function to verify the ID token using the signing key 
const verifyGoogleToken = async (token) => {
    try {
        const decode = jwt.decode(token,{complete:true})
        if(!decode)
        {
            new ApiError(null,"invalid Token")
        }

        const kid = decode.header.kid;
        const singingKey = await getSigningKey(kid);

        // verify the token using the singing key 
        const verifiedToken = jwt.verify(token,singingKey,{
            algorithms:["RS256"],
            audience:process.env.GOOGLE_CLIENT_ID,
        });
        return verifiedToken;

    } catch (error) {
       console.log(error);
        new ApiError(null,"Token Verification failed")
    }
    
};

// Redirect to Google Login 
const googleLogin = async (req,res) =>{
    const state = generateState();
    const nonce = generateNonce();

    // store state and nonce in cookie
    res.cookie("oauth_state",state,{
        httpOnly:false,
        maxAge:600000,
        sameSite:"lax",
        secure:false,

    });

    res.cookie("oauth_nonce",nonce,{
        httpOnly:false,
        maxAge:600000,
        sameSite:"lax",
        secure:false
    });

   const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}&response_type=code&scope=email%20profile%20openid&state=${state}&nonce=${nonce}`;

console.log("Redirecting to:", googleAuthUrl);
res.redirect(googleAuthUrl);


};


// Handle Google Callback and Exchange Code for Token 
const googleCallback = asyncHandler( 
    async (req,res) => {

        console.log("cookie",req.cookies)
        const {code,state} = req.query;
        console.log("code hai ",code)
        const savedState = req.cookies.oauth_state;
        const savedNonce = req.cookies.oauth_nonce;

        // clear the cookies after use
        res.clearCookie("oauth_state");
        res.clearCookie("oauth_nonce");

        if(!state || !savedState || state !== savedState){
            return res.status(401).json(
                new ApiError(401,"Invalid state parameter")
            );
        }

        // Exchange code for google token 
        const tokenResponse = await axios.post(
            "https://oauth2.googleapis.com/token",
            null,
            {
                params:{
                    client_id:process.env.GOOGLE_CLIENT_ID,
                    client_secret:process.env.GOOGLE_CLIENT_SECRET,
                    redirect_uri:process.env.GOOGLE_REDIRECT_URI,
                    code,
                    grant_type: "authorization_code",
                },
            }
        );


        const {id_token,refresh_token} = tokenResponse.data;
        if(!id_token){
            return res.status(401).json(
                new ApiError(401,"Invalid Id token")
            );
        }

        // verify the ID token 
        const decodedToken = await verifyGoogleToken(id_token);
        if(!decodedToken){
            return res.status(401).json(
                new ApiError(401,"Invalid ID token")
            );
        }

        console.log("decode token",decodedToken)

        // check if the nonce matches the one stored in the cookie
        if(!decodedToken.nonce || decodedToken.nonce !==savedNonce){
            return res.status(401).json(
                new ApiError(401,"Invalid nonce parameter")
            );
        }

        let user = await User.findOne({googleId:decodedToken.sub});

         const localPath = null;
        const url = `${decodedToken.picture}`;

        if(!user){
            user = await User.create({
                googleId:decodedToken.sub,
                email:decodedToken.email,
                name:decodedToken.name,
                refreshToken:refresh_token || null,
                avatar:{
                url,
                localPath
            },
            username:decodedToken.given_name,
            password:decodedToken.at_hash,

            });
        }else if(refresh_token){
            user.refreshToken = refresh_token;
            await user.save();
        }

        // generate our own JWT token for the user 
        const access_token = user.generateAccessToken();

        // set token in cookie 
        res.cookie("access_token",access_token,{
            httpOnly:true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 3600000, // 1 hour
        });

        res.status(201).json(
            new ApiResponse(201,{id:user._id,email:user.email,name:user.name},"User Login successfull")
        )

        
    }
)


export {googleLogin,googleCallback}