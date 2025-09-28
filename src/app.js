import express, { urlencoded } from 'express'
import healthCheckRouter from './routes/healthCheck.routes.js';
import userAuthRouter from './routes/user.auth.routes.js';
import errorHandler from './middleware/error.handler.js';
import cookieParser from 'cookie-parser';
import googleRouter from './routes/user.google.route.js';
import projectRouter from './routes/project.route.js';
import notesRouter from './routes/notes.route.js';


const app = express();
app.use(cookieParser())
app.use(express.json());
app.use(express.urlencoded({extended:true}))

app.get("/",(req,res)=>{
    res.send("hiii")
})

app.use("/api/v1/health-check",healthCheckRouter);
app.use('/api/v1/users',userAuthRouter);
app.use('/api/v1/auth',googleRouter);
app.use('/api/v1/project',projectRouter)
app.use('/api/v1/notes',notesRouter)
app.use(errorHandler)
export default(app);