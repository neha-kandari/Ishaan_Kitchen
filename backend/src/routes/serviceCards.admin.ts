import { Router } from "express";
import multer from "multer";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import {
  deleteServiceCardImage,
  listAdminServiceCards,
  updateServiceCardImage,
} from "../controllers/serviceCardController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

export const serviceCardsAdminRouter = Router();

serviceCardsAdminRouter.use(requireAdminAuth);
serviceCardsAdminRouter.get("/", listAdminServiceCards);
serviceCardsAdminRouter.put("/:slot", upload.single("file"), updateServiceCardImage);
serviceCardsAdminRouter.delete("/:slot", deleteServiceCardImage);
