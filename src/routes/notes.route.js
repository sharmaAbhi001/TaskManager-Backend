import { UserRoleEnums } from "../utils/constants.js";
import express from 'express';
import { validateProjectPermission } from "../middleware/userPermission.js";
import { createNotes, deleteNote, getNotes, updateNotes } from "../controllers/notes.controller.js";
import isUserLogedIn from "../middleware/user.jwtValidation.js";
import { noteContentValidator } from "../validators/index.js";
import { validat } from "../middleware/validator.middleware.js";




const notesRouter = express.Router();

notesRouter.post("/:projectId",noteContentValidator(),validat,isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.PROJECT_ADMIN,UserRoleEnums.MEMBER]),createNotes);
notesRouter.get("/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.MEMBER,UserRoleEnums.PROJECT_ADMIN]),getNotes)
notesRouter.post("/update/:projectId",noteContentValidator(),validat,isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.MEMBER,UserRoleEnums.PROJECT_ADMIN]),updateNotes)
notesRouter.delete("/delete/:projectId",isUserLogedIn,validateProjectPermission([UserRoleEnums.ADMIN,UserRoleEnums.MEMBER,UserRoleEnums.PROJECT_ADMIN]),deleteNote)
 



export default notesRouter;