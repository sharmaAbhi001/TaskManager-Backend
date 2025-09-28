import mongoose from "mongoose";
import { Schema } from "mongoose"
import { UserAvailableRoles, UserRoleEnums } from "../utils/constants";


const taskMemberSchema = new Schema({
    
    assignedTo:{
    type:Schema.Types.ObjectId,
    ref:"User",
    required:true,
   },
    assignedBy:{
        type:Schema.Types.ObjectId,
       ref:"User",
       required:true,
      },

    task:{
        type:Schema.Types.ObjectId,
       ref:"Task",
       required:true,
    },
    },
    {timestamps:true}
)

const TaskMember = mongoose.model("TaskMember",taskMemberSchema);

export default TaskMember;