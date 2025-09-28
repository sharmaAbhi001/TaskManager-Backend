import { validationResult } from "express-validator";
import ApiError from "../utils/err-Api.js";


export const validat = (req,res,next) =>{

    const errors = validationResult(req);

    if(errors.isEmpty())
    {
        return next();
    }

    const extractedErrors = [];


    errors.array().map((err)=> extractedErrors.push({
        [err.path]:err.msg
    }));


    throw new ApiError(422,'data is not valid ',extractedErrors)



}