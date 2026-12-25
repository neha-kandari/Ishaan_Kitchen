import { Router } from "express";
import { listGallery } from "../controllers/galleryController.js";

export const galleryPublicRouter = Router();

// Images are served directly from Cloudinary (the stored `src` is already a
// full Cloudinary URL) — no local proxy route needed.
galleryPublicRouter.get("/", listGallery);
