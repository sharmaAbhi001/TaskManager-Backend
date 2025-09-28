import mongoose from "mongoose";
import { Schema } from "mongoose";
import { AvailableTaskStatuses, TaskStatusEnum } from "../utils/constants";


const taskSchema = new mongoose({
   title:{
    type:String,
    required:true,
    trim:true,
   },
   description:{
    type:String,
   },
   project:{
    type:Schema.Types.ObjectId,
    ref:"Project",
    required:true,
   },
  
   status:{
    type:String,
    enum:AvailableTaskStatuses,
    default:TaskStatusEnum.TODO
   },
   attachments:{
    type:[{
        url:String,
        mimeType:String,
        size:Number,
    }],
    default:[],
   }
},{timestamps: true });




const Task = mongoose.model("Task",taskSchema);

export default Task;