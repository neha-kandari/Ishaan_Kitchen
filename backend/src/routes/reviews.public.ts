import { Router } from "express";
import { getReviews } from "../controllers/reviewsController.js";

export const reviewsPublicRouter = Router();

reviewsPublicRouter.get("/", getReviews);
