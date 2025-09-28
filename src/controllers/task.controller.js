import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/err-Api.js";
import Project from "../models/project.models.js";
import Task from "../models/task.models.js";
import ApiResponse from "../utils/res-Api.js";
import User from "../models/user.models.js";
import TaskMember from "../models/taskMember.models.js";

const createTasks = asyncHandler(
    async (req,res) => {
        
        const {projectId} = req.params;
       const {title,description} = req.body;
       const attachments = req.files;

       if(!projectId){
        return res.status(404).json(
            new ApiError(404,"Project Id is required")
        )
       }

       const project = await Project.findOne({_id:projectId});
       if(!project){
        return res.status(404).json(
            new ApiError(404,"Project not found")
        )
       }

       // create task 
       const task = await Task.create({
        title,
        description,
        project:project._id,
        attachments,
       });

       res.status(201).json(
        new ApiResponse(201,task,"Task Created Successfully")
       )


    }
)

// get task by project id 

const getAllTaskByProjectId = asyncHandler(
    async (req,res) => {
        
        const {projectId} = req.params;

        const project = await Project.findOne({_id:projectId});
        if(!project){
            return res.status(404).json(
                new ApiError(404,"Project not found")
            )
        }

        const tasks = await Task.find({project:project._id});

        if(!tasks){
            return res.status(404).json(
                new ApiError(404,"Tasks not found")
            )
        }

        res.status(200).json(
            new ApiResponse(200,tasks,"Tasks found")
        )


    }
)

const getTaskById = asyncHandler(
    async (req,res) => {
        
        const {taskId} = req.params;
        const userId = req.user._id;

        if(!taskId){
            return res.status(404).json(
                new ApiError(404,"Task Id is required")
            )
        }





        const taskMember = await TaskMember.findOne({task:taskId,$or:[{assignedTo:userId},{assignedBy:userId}]});
        if(!taskMember){
            return res.status(404).json(
                new ApiError(404,"your are not member of this task")
            )
        }

        const task = await Task.findOne({_id:taskId});
        if(!task){
            return res.status(404).json(
                new ApiError(404,"Task not found")
            )
        }

        res.status(200).json(
            new ApiResponse(200,task,"Task found")  
        )


    }
)   
// update task by task id

const updateTaskById = asyncHandler(
    async (req,res) => {
        
        const {taskId} = req.params;
        const {title,description,status} = req.body;
        const attachments = req.files;

        const task = await Task.findOne({_id:taskId});
        if(!task){
            return res.status(404).json(
                new ApiError(404,"Task not found")
            )
        }


        // apply condition update only these fields which is is present in req.body

        if(title) task.title = title;
        if(description) task.description = description;
        if(status) task.status = status;
        if(attachments) task.attachments = attachments;

       

        await task.save();

        res.status(200).json(
            new ApiResponse(200,task,"Task updated")
        )

    }
)

// delete task by task id

const deleteTaskById = asyncHandler(
    async (req,res) => {
        
        const {taskId} = req.params;    

        const task = await Task.findOneAndDelete({_id:taskId});
        if(!task){
            return res.status(404).json(
                new ApiError(404,"Task not found")
            )
        }

        res.status(200).json(
            new ApiResponse(200,task,"Task deleted")
        )

    }       

)

// add member to task
const addMemberToTask = asyncHandler(
    async (req,res) => {

        
        const {taskId} = req.params;
        const {email,role} = req.body;
        const userId = req.user._id;

        const task = await Task.findOne({_id:taskId});
        if(!task){
            return res.status(404).json(
                new ApiError(404,"Task not found")
            )
        }

        const member = await User.findOne({email:email});
        if(!member){
            return res.status(404).json(
                new ApiError(404,"Member not found")
            )
        }

        // add member to task
        // task.members.push({member:member._id,role:role});
        // await task.save();

        const taskMember = await TaskMember.create({
            task:task._id,
            assignedTo:member._id,
            assignedBy:userId,
            role,
        })

        if(!taskMember){
            return res.status(500).json(
                new ApiError(500,"Something went wrong")
            )
        }

        res.status(201).json(
            new ApiResponse(201,taskMember,"Member Added Successfully")

        )
 

    }
)


// delete member to task
const deleteMemberToTask = asyncHandler(
    async (req,res) => {
        
        const {taskId} = req.params;
        const {email} = req.body;
        const userId = req.user._id;

        const task = await Task.findOne({_id:taskId});
        if(!task){
            return res.status(404).json(
                new ApiError(404,"Task not found")
            )
        }   

        const member = await User.findOne({email:email});
        if(!member){
            return res.status(404).json(
                new ApiError(404,"Member not found")
            )
        }

        const taskMember = await TaskMember.findOne({task:task._id,assignedTo:member._id});
        if(!taskMember){
            return res.status(404).json(
                new ApiError(404,"Member not found")
            )
        }   

        await TaskMember.deleteOne({task:task._id,assignedTo:member._id});

        res.status(201).json(
            new ApiResponse(201,taskMember,"Member Deleted Successfully")

        )       

    }
)




export {createTasks ,getAllTaskByProjectId,updateTaskById,deleteTaskById,addMemberToTask,deleteMemberToTask,getTaskById};