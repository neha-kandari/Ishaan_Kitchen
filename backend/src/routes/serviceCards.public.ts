import { Router } from "express";
import { listServiceCards } from "../controllers/serviceCardController.js";

export const serviceCardsPublicRouter = Router();

serviceCardsPublicRouter.get("/", listServiceCards);
