
import asyncHandler from "../utils/asyncHandler.js"
import ApiResponse from "../utils/res-Api.js"
import mongoose from "mongoose";
const healthCheck = asyncHandler (
     async (req,res) => {
res.status(200).json(new ApiResponse(200,{message:'server is running '}))
        
    
     }
)


export {healthCheck}