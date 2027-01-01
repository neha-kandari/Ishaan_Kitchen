import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { pricingPublicRouter } from "./routes/pricing.public.js";
import { pricingAdminRouter } from "./routes/pricing.admin.js";
import { settingsPublicRouter } from "./routes/settings.public.js";
import { settingsAdminRouter } from "./routes/settings.admin.js";
import { leadsPublicRouter } from "./routes/leads.public.js";
import { leadsAdminRouter } from "./routes/leads.admin.js";
import { galleryPublicRouter } from "./routes/gallery.public.js";
import { galleryAdminRouter } from "./routes/gallery.admin.js";
import { fixturesPublicRouter } from "./routes/fixtures.public.js";
import { fixturesAdminRouter } from "./routes/fixtures.admin.js";
import { serviceCardsPublicRouter } from "./routes/serviceCards.public.js";
import { serviceCardsAdminRouter } from "./routes/serviceCards.admin.js";
import { reviewsPublicRouter } from "./routes/reviews.public.js";
import { authRouter } from "./routes/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins.length > 0 ? env.corsOrigins : false,
    })
  );
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/pricing", pricingPublicRouter);
  app.use("/api/admin/pricing", pricingAdminRouter);
  app.use("/api/settings", settingsPublicRouter);
  app.use("/api/admin/settings", settingsAdminRouter);
  app.use("/api/leads", leadsPublicRouter);
  app.use("/api/admin/leads", leadsAdminRouter);
  app.use("/api/gallery", galleryPublicRouter);
  app.use("/api/admin/gallery", galleryAdminRouter);
  app.use("/api/fixtures", fixturesPublicRouter);
  app.use("/api/admin/fixtures", fixturesAdminRouter);
  app.use("/api/service-cards", serviceCardsPublicRouter);
  app.use("/api/admin/service-cards", serviceCardsAdminRouter);
  app.use("/api/reviews", reviewsPublicRouter);
  app.use("/api/auth", authRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
