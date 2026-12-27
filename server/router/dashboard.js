import express from "express";
import { DashboardUsername } from "../controller/dashboard/username.js";
import { Find_Jobs } from "../controller/dashboard/job-management/find_Jobs.js";

const router = express.Router();

router.get("/username", DashboardUsername);
router.get("/job-management/find-jobs", Find_Jobs);

export default router;
