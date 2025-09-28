import express from 'express'
import { googleLogin,googleCallback } from '../controllers/user.google.controller.js';


const googleRouter = express.Router();


googleRouter.get("/login/google",googleLogin);
googleRouter.get('/google/callback',googleCallback);


export default googleRouter;
