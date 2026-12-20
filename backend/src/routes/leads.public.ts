import { Router } from "express";
import rateLimit from "express-rate-limit";
import { createLead } from "../controllers/leadController.js";

export const leadsPublicRouter = Router();

// Mirrors the login route's rate limit — this is a public, unauthenticated
// write endpoint, so it needs its own abuse guard.
const createLeadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

leadsPublicRouter.post("/", createLeadLimiter, createLead);
