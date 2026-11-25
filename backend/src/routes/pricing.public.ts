import { Router } from "express";
import { getAllPricing, getPricingByKind } from "../controllers/pricingController.js";

export const pricingPublicRouter = Router();

pricingPublicRouter.get("/", getAllPricing);
pricingPublicRouter.get("/:kind", getPricingByKind);
