import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/err-Api.js";
import ApiResponse from "../utils/res-Api.js"
import Project from "../models/project.models.js";
import ProjectMember from "../models/projectMember.models.js";
import { UserAvailableRoles, UserRoleEnums } from "../utils/constants.js";
import User from "../models/user.models.js";
import { userInfo } from "os";
import mongoose from "mongoose";

const creatProject = asyncHandler( async (req,res) => {
   
    // 1.take data 
    const {name,description} = req.body;
    const userId = req.user;

    // 2.check data
    if(!userId){
        return res.status(404).json(
          new ApiError(401,"unAthorised user Login Please")
        );
        }
    // 3.create new Project 
    const project =   await Project.create({
        title:name,
        description:description,
        createdBy:userId._id,
       });

      await project.save();
    // 4.create new enry on projectMember table 

    if(!project){
        return res.status(500).json(
            new ApiError(500,"Internal Server Error")
                )
    }

  const projectMember = await ProjectMember.create({
        user:userId._id,
        project:project._id,
        role:UserRoleEnums.PROJECT_ADMIN
    })

    if(!projectMember){
        return res.status(500).json(
            new ApiError(500,"Internal Server Error")
                )
    }

    // 5 return response 

    res.status(201).json(
        new ApiResponse(201,project,"Project Created SuccessFully")
    )
    
});

const getMyProject = asyncHandler(
    async (req,res) => {
        
        const userId = req.user;

        if(!userId){
            return res.status(401).json(
                new ApiError(401,"login kar bsdk")
            )
        }

        const projects = await Project.find({createdBy:userId._id});

        if(!projects){
            return res.status(404).json(
                new ApiError(404,"data not found ")
            );
        }


        res.status(200).json(
            new ApiResponse(200,projects,"Your Projects are here. You are Admin")
        )

    }
);

// add project Member 
const addProjectMember = asyncHandler(
    async (req,res) => {
        
        // get Data 
        const userId = req.user;
        const {projectId }= req.params;
        const {email,role} = req.body;
    

        // validate data
        if(!userId){
            return res.status(400).json(
                new ApiError(400,"bad request")
            )
        }



        // find project 
        const project = await Project.findOne({_id:projectId});
        if(!project){
            return res.status(404).json(
                new ApiError(404,"Project not found")
            )
        }
        // find user 
        const member = await User.findOne({email:email});
        if(!member){
            return res.status(404).json(
                new ApiError(404,"Member data not Found")
            );
        }

        // check wheater a user is alredy present

        const existingProjectMember = await ProjectMember.findOne({
            $and:[
                {user:member._id},
                {project:projectId}
            ]
        });
      

        if(existingProjectMember){
            return res.status(409).json(
                new ApiError (409,"Member is already added")
            )
        }

        
        // add user to project 
        const projectMember = await ProjectMember.create({
            user:member._id,
            project:projectId,
            role:role,
        })
        
        if(!projectMember){
            return res.status(500).json(
                new ApiError(500,"Something went wrong")
            )
        }

        res.status(201).json(
            new ApiResponse(201,projectMember,`${member.fullName} is added successfully`)
        )

    }
)


// getProjectMember 
const getProjectMember = asyncHandler(
    async (req,res) => {
        // get data
       const {projectId} = req.params;
       const userInfo = req.user;
       
       // find project in database

       const project = await Project.findOne({_id:projectId});
       if(!project){
        return res.status(404).json(
            new ApiError(404,"data not found")
        )
       }

       const allMember = await ProjectMember.find({project:project._id}).select("role").populate("user","username fullName email");
      

   

      res.status(200).json(
        new ApiResponse(200,allMember,"Here is your data")
      )


    }
)

// getAllProject in which I am member

const getAllProject = asyncHandler(
    async (req,res) => {
        
        // get data 
     const   userInfo = req.user;
        
        // const allProjectData = await ProjectMember.find({user:userInfo._id}).select("user role").populate("project").select("title description");

        const allProjectData = await ProjectMember.find({user:userInfo._id});

        const allProjectId = []
         allProjectData.map((apd)=> allProjectId.push(apd.project) )


         const projectsData = await Project.find({_id:{$in:allProjectId}}).select("title description");


        res.status(200).json(
            new ApiResponse(200,projectsData,"there are your project")
        )
        
    }
)

// get Project by ProjectId

const getProjectById = asyncHandler(
    async (req,res) => {
        
        // get projectId
        const {projectId} = req.params;
        const userInfo = req.user;

    // 2.check data
    if(!userInfo){
        return res.status(404).json(
          new ApiError(401,"unAthorised user Login Please")
        );
        }

        const project = await Project.findOne({_id:projectId}).select("title description");
        if(!project)
        {
            return res.status(404).json(
                new ApiError(404,"data not found")
            )
        }

        res.status(200).json(
            new ApiResponse(200,project,"your project")
        )

    }
)

//update project 
  const updateProject = asyncHandler(
    async (req,res) => {
        
        // get data 
        const {projectId} = req.params;
        const {name,description} = req.body;
        const userInfo = req.user;

        // find project created by user means only admin can modify it 

        const project  = await Project.findOne({
            $and:[
                {_id:projectId},
                {createdBy:userInfo._id}
            ]
        }).select("title description");

        if(!project){

            return res.status(404).json(
                new ApiError(404,"data not found")
            )

        }

        if(name) project.title = name;

        if(description) project.description = description;

       

        await project.save();

        res.status(201).json(
            new ApiResponse(201,project,"Project updated successfully")
        )





    }
  );

  // delete project 
  const deleteProject = asyncHandler(
    async (req,res) => {
        
        // get data
        const {projectId} = req?.params;
        const userInfo = req.user;

        if(!projectId){
            return res.status(404).json(
                new ApiError (404,"project is required")
            )
        }


        const deletedProject = await Project.findOneAndDelete({
            $and:[
                {_id:new mongoose.Types.ObjectId(projectId)},
                {createdBy:new mongoose.Types.ObjectId(userInfo._id)}
            ]
        });

        // console.log(deletedProject);

        if(!deletedProject){
    return res.status(404).json(
        new ApiError (404,"Project not found or not authorized")
    );
}


        const deleteMember = await ProjectMember.deleteMany({project:new mongoose.Types.ObjectId(projectId)});
        

        if(!deletedProject  && !(deleteMember.deletedCount>0) )
        {
             return res.status(404).json(
                new ApiError (404,"Data not found or ypu are not authorised")
            )
        };

        res.status(201).json(
            new ApiResponse(201,deletedProject,"project deleted SuccessFully")
        )

    }
  );

  // update member-role
  const updateMemberRole = asyncHandler(
    async (req,res) => {
        
        // get data 
        const userInfo = req.user;
        const {projectId} = req.params;
        const {email,newRole} = req.body;

        const project = await Project.findOne({
            $and:[
                {_id:projectId},
                {user:userInfo._id}
            ]
        });

        if(!project){
            return res.status(404).json(
                new ApiError(404,"project is not found")
            );
        }
        const member = await User.findOne({email:email});
        if(!member){
            return res.status(404).json(
                new ApiError(404,"member email is not valid")
            );
        }

        const projectMember = await ProjectMember.findOne({
            $and:[
                {project:projectId},
                {user:member._id}
            ]
        })

        if(!projectMember){
            return res.status(404).json(
                new ApiError(404,"email is not related with this project")
            );
        }

       projectMember.role = newRole;
       await projectMember.save();


       res.status(201).json(
        new ApiResponse(201,projectMember,"Member role updated successfully")
       )


    }
  )

export {creatProject,getMyProject,addProjectMember,getProjectMember,getAllProject,getProjectById,updateProject,deleteProject,updateMemberRole};