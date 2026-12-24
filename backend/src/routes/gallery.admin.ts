import { Router } from "express";
import multer from "multer";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import {
  createGalleryImage,
  deleteGalleryImage,
  listAdminGallery,
  updateGalleryImage,
} from "../controllers/galleryController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

export const galleryAdminRouter = Router();

galleryAdminRouter.use(requireAdminAuth);
galleryAdminRouter.get("/", listAdminGallery);
galleryAdminRouter.post("/", upload.single("file"), createGalleryImage);
galleryAdminRouter.put("/:id", upload.single("file"), updateGalleryImage);
galleryAdminRouter.delete("/:id", deleteGalleryImage);
