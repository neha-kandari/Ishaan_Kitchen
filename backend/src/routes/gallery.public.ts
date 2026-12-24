import { Router } from "express";
import { listGallery, serveGalleryImage } from "../controllers/galleryController.js";

export const galleryPublicRouter = Router();

galleryPublicRouter.get("/", listGallery);
// Keys are of the form "kitchen/<uuid>.jpg" — the slash needs to survive as
// part of the param, so it's matched with a wildcard (Express 4's `*`,
// captured positionally) rather than a named `:key` segment.
galleryPublicRouter.get("/image/*", (req, res) => {
  const key = (req.params as unknown as Record<string, string>)["0"];
  return serveGalleryImage(req, res, key);
});
