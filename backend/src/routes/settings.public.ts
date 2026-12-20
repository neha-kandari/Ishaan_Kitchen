import { Router } from "express";
import { getSettings } from "../controllers/settingsController.js";

export const settingsPublicRouter = Router();

settingsPublicRouter.get("/", getSettings);
