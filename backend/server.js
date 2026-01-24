import express from 'express';
import dotenv from 'dotenv';
import { connectDb } from './src/database/db.js';
import useRoutes from './src/routes/userRoutes.js'
import cors from 'cors';

dotenv.config()

const app=express()
const PORT=process.env.PORT

app.use(cors())
app.use(express.json())

app.use('/api/users', useRoutes)

app.listen(PORT,()=>{
    connectDb()
    console.log(`Server is listening at port: ${PORT}`)
})