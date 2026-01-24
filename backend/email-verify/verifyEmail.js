import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const verifyEmail = (token, email) => {
    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    })

    const mailConfigurations={
        from: process.env.EMAIL_USER,

        to:email,

        subject:'Email Verification',

        text:`Hello You have recently visited our website. please follow the given link to verify the email 
        http://localhost:5173/verify/${token}`
    }

    transporter.sendMail(mailConfigurations,function(error,info){
        if(error) throw Error(error)
        console.log('Email Sent Successfully'+info.response)
    })
}