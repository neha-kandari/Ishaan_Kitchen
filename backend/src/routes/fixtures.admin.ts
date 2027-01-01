import { Router } from "express";
import multer from "multer";
import { requireAdminAuth } from "../middleware/requireAdminAuth.js";
import {
  createFixture,
  deleteFixture,
  listAdminFixtures,
  updateFixture,
  updateFixtureCategory,
} from "../controllers/fixtureController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

export const fixturesAdminRouter = Router();

fixturesAdminRouter.use(requireAdminAuth);
fixturesAdminRouter.get("/", listAdminFixtures);
fixturesAdminRouter.post("/", upload.single("file"), createFixture);
fixturesAdminRouter.put("/category/:kind/:slug", updateFixtureCategory);
fixturesAdminRouter.put("/:id", upload.single("file"), updateFixture);
fixturesAdminRouter.delete("/:id", deleteFixture);
