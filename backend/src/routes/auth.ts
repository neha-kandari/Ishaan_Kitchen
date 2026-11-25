import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login } from "../controllers/authController.js";

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post("/login", loginLimiter, login);
