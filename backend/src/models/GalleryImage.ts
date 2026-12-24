import { Schema, model } from "mongoose";
import type { GalleryImage } from "../types/calculatorConfig.js";

const GalleryImageSchema = new Schema(
  {
    kind: { type: String, enum: ["kitchen", "wardrobe"], required: true, index: true },
    // Blob store key the image bytes are kept under — not the public URL.
    key: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    alt: { type: String, required: true },
    caption: { type: String, required: true },
    tag: { type: String, required: true, default: "Completed Project" },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    order: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

export type GalleryImageDoc = GalleryImage;

export const GalleryImageModel = model<GalleryImageDoc>("GalleryImage", GalleryImageSchema);
