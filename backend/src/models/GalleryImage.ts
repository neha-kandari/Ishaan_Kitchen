import { Schema, model } from "mongoose";
import type { GalleryImage } from "../types/calculatorConfig.js";

const GalleryImageSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ["kitchen", "wardrobe", "bathroom", "tvpanel"],
      required: true,
      index: true,
    },
    // Cloudinary identifiers — the image bytes live on Cloudinary, not this
    // server; publicId is only needed to replace/delete the asset later.
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    alt: { type: String, required: true },
    caption: { type: String, required: true },
    tag: { type: String, required: true, default: "Completed Project" },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    order: { type: Number, required: true, default: 0 },
    archived: { type: Boolean, required: true, default: false, index: true },
  },
  { timestamps: true }
);

export type GalleryImageDoc = GalleryImage;

export const GalleryImageModel = model<GalleryImageDoc>("GalleryImage", GalleryImageSchema);
