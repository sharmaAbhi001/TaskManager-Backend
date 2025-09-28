import jwt from 'jsonwebtoken'
import ApiError from "../utils/err-Api.js";
import User from '../models/user.models.js';

const isUserLogedIn = async (req,res,next) => {
    
    try {
        const accessToken = req.cookies.ACCESS_TOKEN;
    const refreshToken = req.cookies.REFRESH_TOKEN;     
    if(!accessToken)
    {
       if(!refreshToken){
        return res.status(401).json(
            new ApiError(401,"unAthorised User")
        )
       }
      const   decodedRefreshToken = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);
         const user = await User.findOne({_id:decodedRefreshToken._id});
       if(!user) {
         return res.status(400).json(
            new ApiError(400,"Bad request Token is invalid user not found")
        )
       }
       if(user.refreshToken!==refreshToken)
       {
         return res.status(400).json(
            new ApiError(400,"Bad request Token is Expire Login again ")
        )
       }

     const newAccessToken =  user.generateAccessToken();
     const newRefreshToken =  user.generateRefreshToken();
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
    res.cookie("ACCESS_TOKEN",newAccessToken,cookieOptionAccess);
    res.cookie("REFRESH_TOKEN",newRefreshToken,cookieOptionRefresh);
    // set refresh token in database 
    user.refreshToken=newRefreshToken;
    // save user 
    await user.save();
      
    req.user=decodedRefreshToken;
    next();
    }
    else{
        
         const decodedAccessToken = jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET);
      
         const user = await User.findOne({_id:decodedAccessToken._id});
       if(!user) {
         return res.status(400).json(
            new ApiError(400,"Bad request Token is invalid user not found")
        )
       }

       if(user.refreshToken!==refreshToken)
       {
         return res.status(400).json(
            new ApiError(400,"Bad request Token is Expire Login again ")
        )
       }

     const newAccessToken =  user.generateAccessToken();
     const newRefreshToken =  user.generateRefreshToken();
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
    res.cookie("ACCESS_TOKEN",newAccessToken,cookieOptionAccess);
    res.cookie("REFRESH_TOKEN",newRefreshToken,cookieOptionRefresh);
    // set refresh token in database 
    user.refreshToken=newRefreshToken;
    // save user 
    await user.save();
      
    req.user=decodedAccessToken;
    next();
    }

    } catch (error) {
        console.log(error)
        return res.status(500).json(
            new ApiError(500,"Internal server Error")
        )
    }
   

}

export default isUserLogedIn;