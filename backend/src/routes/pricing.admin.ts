import { Router } from "express";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import { getPricingByKind, putPricingByKind } from "../controllers/pricingController.js";

export const pricingAdminRouter = Router();

pricingAdminRouter.use(requireAdminAuth);
pricingAdminRouter.get("/:kind", getPricingByKind);
pricingAdminRouter.put("/:kind", putPricingByKind);
