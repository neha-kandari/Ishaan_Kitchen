import { Router } from "express";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import { getSettings, putSettings } from "../controllers/settingsController.js";

export const settingsAdminRouter = Router();

settingsAdminRouter.use(requireAdminAuth);
settingsAdminRouter.get("/", getSettings);
settingsAdminRouter.put("/", putSettings);
