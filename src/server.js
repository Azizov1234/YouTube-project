import express from "express"
import { config } from "dotenv"
import fileUpload from "express-fileupload"
import userRouter from "./routers/users.routes.js"
import fs from "fs"
import { join } from "path"
config()

const server=express()

server.use(express.json())
server.use(fileUpload())
server.use(userRouter)

server.use((error,req,res,next)=>{
    if(error.status && error.status<500){
        return res.status(error.status).json({
            status:error.status,
            message:error.message,
            name:error.name
        })
    }
    
    else{
        let errorText=`${ new Date().toISOString()}---${req.method}---${req.url}---${error}\n`
        console.log(error);
        
        fs.appendFileSync(join(process.cwd(),"src","logs","logger.txt"),errorText)
        return res.status(500).json({
            status:500,
            message:"InternalServerError"
        })
    }
})
server.listen(process.env.PORT,()=>{console.log('Server is running...');
})