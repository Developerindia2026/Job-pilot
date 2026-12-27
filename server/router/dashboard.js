import express from "express";
import { DashboardUsername } from "../controller/dashboard/username.js";

const router = express.Router();

router.get("/username", DashboardUsername);

export default router;
