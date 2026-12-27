import { signup } from "../controller/auth/signup.js";
import { sendOtp } from "../controller/auth/sendOTP.js";
import { verifyOTP } from "../controller/auth/verifyOTP.js";
import { Logout } from "../controller/auth/logout.js";
import { Login } from "../controller/auth/login.js";
import express from "express";

const router = express.Router();

router.post("/signup", signup);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOTP);
router.post("/logout", Logout);
router.post("/login", Login);

export default router;
