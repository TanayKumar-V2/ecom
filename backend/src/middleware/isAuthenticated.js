import jwt from 'jsonwebtoken'
import { User } from '../models/userModel'


export const isAuthenticated=async(req,res)=>{
    try {
        const authHeaders=req.header.authorization
        if(!authHeaders || !authHeaders.startsWith('Bearer ')){
            res.status(400).json({
                success:false,
                message:"Token missing"
            })
        }
        const token=authHeaders.split(" ")[1]
        let decoded
        try {
            decoded=jwt.verify(token, process.env.SECRET_KEY)
        } catch (error) {
            if(error.name==="TokenExpiredError"){
                return res.status(400).json({
                    success:false,
                    message:"Registration token has expired"
                })
            }
            return res.status(400).json({
                success:false,
                message:"User token missing or invalid"
            })
        }
        let user=await User.findById(decoded.id)
        if(!user){
            
        }
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}