import mongoose from "mongoose";
import { Schema } from "mongoose";
import { UserAvailableRoles, UserRoleEnums } from "../utils/constants.js";


const projectMemberSchema = new Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    project:{
      type:Schema.Types.ObjectId,
      ref:"Project",
      required:true,
    },
    role:{
        type:String,
        enum:UserAvailableRoles,
        default:UserRoleEnums.MEMBER,
    }
},{timestamps:true});




const ProjectMember = mongoose.model('ProjectMember',projectMemberSchema);

export default ProjectMember;