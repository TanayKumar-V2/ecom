import { Router } from "express";
import { login, register, reVerify, verify } from "../controllers/userController.js";

const router=Router()

router.post('/register', register)
router.post('/verify',verify)
router.post('/reVerify',reVerify)
router.post('/login', login)

export default router