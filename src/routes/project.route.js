import express from "express";
import isUserLogedIn from "../middleware/user.jwtValidation.js";
import { addMemberProjectRoleValidator, addMemberProjectValidator, createProjectValidator } from "../validators/index.js";
import { validat } from "../middleware/validator.middleware.js";
import{ validateProjectPermission }from "../middleware/userPermission.js"
import { addProjectMember, creatProject, deleteProject, getAllProject, getMyProject, getProjectById, getProjectMember, updateMemberRole, updateProject } from "../controllers/project.controller.js";
import { UserRoleEnums } from "../utils/constants.js";
const projectRouter = express.Router();



//CreateProject
projectRouter.post("/new-project",createProjectValidator(),validat,isUserLogedIn,creatProject)
// getProjectAdmin
projectRouter.get("/my-project",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getMyProject)
//getAllProject 
projectRouter.get("/getProject",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getAllProject)
//getProjectById
projectRouter.get("/getProject/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getProjectById)
//updateProject
projectRouter.post("/updateProject/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),updateProject);
// deleteProject
projectRouter.delete("/deleteProject/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),deleteProject);
// getProjectMember
projectRouter.get("/getProject/member/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getProjectMember);
// add ProjectMember
projectRouter.post("/addMember/:projectId",addMemberProjectValidator(),validat,isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),addProjectMember);
// updateProjectMember
projectRouter.post("/updateMember/:projectId",addMemberProjectRoleValidator(),validat,isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),updateMemberRole);
//updateMemberRole
// projectRouter.post("/updateMember-role/:projectId",isUserLogedIn,validat,updateMemberRole);
// delete member
projectRouter.delete("/removeMember/:projectId",isUserLogedIn)



export default projectRouter;