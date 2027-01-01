import { Schema, model } from "mongoose";
import type { Fixture } from "../types/calculatorConfig.js";

const FixtureSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ["kitchen", "wardrobe"],
      required: true,
      index: true,
    },
    categorySlug: { type: String, required: true, index: true },
    categoryLabel: { type: String, required: true },
    categoryBlurb: { type: String, required: true, default: "" },
    categoryOrder: { type: Number, required: true, default: 0 },
    // Cloudinary identifiers — the image bytes live on Cloudinary, not this
    // server; publicId is only needed to replace/delete the asset later.
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    alt: { type: String, required: true },
    order: { type: Number, required: true, default: 0 },
    archived: { type: Boolean, required: true, default: false, index: true },
  },
  { timestamps: true }
);

export type FixtureDoc = Fixture;

export const FixtureModel = model<FixtureDoc>("Fixture", FixtureSchema);
