
import pool from "../database/config.js";
import { comparePassword, hashPassword } from "../utils/bcryp.js";
import { ConflictError, InternalServerError, NotFoundError } from "../utils/errors.js";
import {extname, join} from "path"
import { changeJWT } from "../utils/jwt.js";


class UsersService{
    async register(req){
        const {username,password}=req.body
        const{file}=req.files
        
        
        

        let existUser=await pool.query("select * from users where username=$1",[username]) 
        if(existUser.rowCount){
            throw new ConflictError(409,"This is user already registred")
        }
        const fileName= new Date().getTime()+extname(file.name)
        
        
        file.mv(join(process.cwd(),"src","uploads","pictures",fileName),(error)=>{
            if(error)throw new InternalServerError(500,error)
        })
        const newUser= await pool.query("insert into users(username,password,avatar) values($1,$2,$3)  RETURNING *",
            [username,(await hashPassword(password)),fileName]
        )
        
        const {id}=newUser.rows[0]
        return {
            status:201,
            message:"User succesfully created",
            accessToken: changeJWT(id,username,"10m"),
            refreshToken:changeJWT(id,username,"15m")
        }
    }

    async login(req){
        const {username,password}=req.body

        let existUser= await pool.query("select * from users where username=$1",[username])
        let passHash= existUser.rows[0].password
        if(!existUser.rowCount){
            throw new NotFoundError(404,"Username or password wrong")
        }
        if(!await comparePassword(password,passHash)){
             throw new NotFoundError(404,"Username or password wrong")
        }
        return {
            status:200,
            message:"You are in login",
            accessToken:changeJWT(existUser.rows[0].id,username,"10m"),
            refreshToken:changeJWT(existUser.rows[0].id,username,"15m")
        }
        
        
    }
}
export default  new UsersService