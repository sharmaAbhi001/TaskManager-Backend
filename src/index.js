import app from "./app.js";
import 'dotenv/config'
import dbConnect from "./DB/dbconfig.js";

const PORT = process.env.PORT || 4000


dbConnect()
.then(()=>{ 
    app.listen(PORT,()=> console.log(`server running on ${PORT}`))
})
.catch((eror)=> console.log(eror) 
)


