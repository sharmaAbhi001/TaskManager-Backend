import isUserLogedIn from "../middleware/user.jwtValidation.js";
import express from express
import { addMemberToTask, createTasks, deleteMemberToTask, deleteTaskById, getAllTaskByProjectId, getTaskById, updateMemberToTask, updateTaskById } from "../controllers/task.controller.js";
import {userPermission} from "../middleware/userPermission.js";
import { UserRoleEnums } from "../utils/constants.js";
import { createTaskValidator } from "../validators/index.js";
import { validat } from "../middleware/validator.middleware.js";


const taskRouter = express.Router();

taskRouter.post("/create-task/:projectId",createTaskValidator(),validat,isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN]),createTasks)
taskRouter.get("get-task/:taskId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getTaskById)
taskRouter.get("/get-all-task/:projectId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),getAllTaskByProjectId)
taskRouter.post("/update-task/:taskId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),updateTaskById)
taskRouter.delete("/delete-task/:taskId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN]),deleteTaskById)

taskRouter.post("/add-member/:taskId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN]),addMemberToTask)
taskRouter.post("/delete-member/:taskId",isUserLogedIn,userPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN]),deleteMemberToTask)


export default taskRouter;