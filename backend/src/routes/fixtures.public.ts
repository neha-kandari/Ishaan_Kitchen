import { Router } from "express";
import { listFixtures } from "../controllers/fixtureController.js";

export const fixturesPublicRouter = Router();

// Images are served directly from Cloudinary (the stored `src` is already a
// full Cloudinary URL) — no local proxy route needed.
fixturesPublicRouter.get("/", listFixtures);
