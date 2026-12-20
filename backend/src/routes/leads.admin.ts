import { Router } from "express";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import { listLeads } from "../controllers/leadController.js";

export const leadsAdminRouter = Router();

leadsAdminRouter.use(requireAdminAuth);
leadsAdminRouter.get("/", listLeads);
