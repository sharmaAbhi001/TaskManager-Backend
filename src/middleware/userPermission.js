import mongoose from "mongoose";
import ProjectMember from "../models/projectMember.models.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/err-Api.js";

export const validateProjectPermission = (roles = []) => {
  return asyncHandler(async (req, res, next) => {
    
    const userInfo = req.user;    
    const { projectId } = req.params;
    
    if (!projectId) {
      throw new ApiError(200, "Invalid Project Id");
    }

    const projectMember = await ProjectMember.findOne({
      project: new mongoose.Types.ObjectId(projectId),
      user:  new mongoose.Types.ObjectId(userInfo._id),
    });



    if(!projectMember){
        throw new ApiError(404,"you are not authorised");
    }

    const givenRole = projectMember.role;
    req.user.role = givenRole;

    if(!roles.includes(givenRole)){
        throw new ApiError(404,"You are not authorised")
    }

    next()

  });
};
