import express from 'express'
import { userChangePasswordValidator, userForgotPasswordEmailValidator, userLoginValidator, userRegistrationValidator } from '../validators/index.js';
import { validat } from '../middleware/validator.middleware.js';
import { upload } from '../middleware/multer.middleware.js';
import { getProfile, userEmailVerification, userForgotPassword, userLogin, userRegistration, userResetPassword } from '../controllers/user.controller.js';
import isUserLogedIn from '../middleware/user.jwtValidation.js';


const userAuthRouter= express.Router();


userAuthRouter.post("/register",upload.single('avatar'),userRegistrationValidator(),validat,userRegistration);
userAuthRouter.get("/verify",userEmailVerification);
userAuthRouter.post("/forgot-password",userForgotPasswordEmailValidator(),validat,userForgotPassword);
userAuthRouter.post("/reset-password",userChangePasswordValidator(),validat,userResetPassword);
userAuthRouter.post("/login",userLoginValidator(),validat,userLogin);
userAuthRouter.get("/profile",isUserLogedIn,getProfile)

export default userAuthRouter;

