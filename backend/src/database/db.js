import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config()

export const connectDb=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Mongo DB connected successfully")
    }catch(error){
        console.error("Mongo DB connection failed", error)
    }
}