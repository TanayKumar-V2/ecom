import { User } from "../models/userModel.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { verifyEmail } from "../../email-verify/verifyEmail.js";
import { Session } from "../models/sessionModel.js";


export const register=async(req,res)=>{
    try{
        const{firstName,lastName,email,password}=req.body;

        if(!firstName || !lastName || !email || !password){
            res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }

        const user=await User.findOne({email})
        if(user){
            res.status(400).json({
                success:false,
                message:"User already exists"
            })
        }
        const hashedPassword=await bcrypt.hash(password,10)
        const newUser=await User.create({
            firstName,
            lastName,
            email,
            password:hashedPassword
        })
        const token=jwt.sign({id:newUser._id},process.env.SECRET_KEY,{expiresIn:'10m'})
        verifyEmail(token,email)
        newUser.token=token
        await newUser.save()
        return res.status(201).json({
            success:true,
            message:"User registered successfully",
            user:newUser
        })
    }catch(error){
        console.error("Error in user registration:", error);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

export const verify=async(req,res)=>{
    try{
        const authHeaders=req.headers.authorization;
        if(!authHeaders || !authHeaders.startsWith('Bearer ')){
            return res.status(401).json({
                success:false,
                message:"Unauthorized access"
            })
        }
        const token=authHeaders.split(' ')[1]
        let decoded
        try{
            decoded=jwt.verify(token,process.env.SECRET_KEY)
        }catch(error){
            if(error.name==='TokenExpiredError'){
                res.status(400).json({
                    success:false,
                    message:"The token has expired"
                })
            }
            return res.status(400).json({
                success:false,
                message:"Invalid token"
            })
        }
        const user=await User.findById(decoded.id)
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        user.token=null
        user.isVerified=true
        await user.save()
        return res.status(200).json({
            success:true,
            message:"Email verified successfully"
        })
    }catch(error){
        console.error("Error in email verification:", error);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

export const reVerify=async(req,res)=>{
    try {
        const{email}=req.body
        const user=await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }
        const token=jwt.sign({id:user._id},process.env.SECRET_KEY,{expiresIn:'10m'})
        verifyEmail(token,email)
        user.token=token
        await user.save()
        return res.status(200).json({
            success:true,
            message:"Verification email sent again",
            token:user.token
        })
    } catch (error) {
        return res.status(500).json({
            suucess:true,
            message:error.message
        })
    }
}

export const login=async(req, res)=>{
    try {
        const{email,password}=req.body
        if(!email || !password){
            res.status(400).json({
                success:false,
                message:"Missing login credentials"
            })
        }
        const user=await User.findOne({email})
        if(!user){
            res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        const isPasswordValid=await bcrypt(password, user.password)
        if(!isPasswordValid){
            res.status(400).json({
                success:false,
                message:"Incorrect password entered"
            })
        }
        if(user.isVerified===false){
            res.status(400).json({
                success:false,
                message:"User is not verified"
            })
        }
        const accessToken=jwt.sign({id:user._id}, process.env.SECRET_KEY,{expiresIn:'10d'})
        const refreshToken=jwt.sign({id:user._id}, process.env.SECRET_KEY,{expiresIn:'30d'})

        user.isLoggedIn = true
        await user.save()

        const existingSession=await Session.findOne({userId:user._id})
        if(existingSession){
            await Session.deleteOne({user:user._id})
        }

        await Session.create({userId:user.__id})
        res.status(200).json({
            success:true,
            message:`Welcome back ${user.firstName}`,
            user:user,
            accessToken,
            refreshToken
        })
    } catch (error) {
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

export const logout=async(req,res)=>{
    try {
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}
