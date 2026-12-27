import express from "express";
import ConnectDB from "./config/database.js";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./router/authRoutes.js";
import { VerifyToken } from "./middleware/verifyToken.js";
import dashboard from "./router/dashboard.js";

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;
// middlewares
app.use(
  cors({
    origin: process.env.FRONTENDSERVER || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser());
//connectDatabase
await ConnectDB();

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/dashboard", VerifyToken, dashboard);

app.get("/", (req, res) => {
  res.send(`backend is running and listening the port`);
});

app.listen(port, () => {
  console.log(`working on port: ${port}`);
});
