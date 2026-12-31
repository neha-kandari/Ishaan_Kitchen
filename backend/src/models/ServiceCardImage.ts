import { Schema, model } from "mongoose";

export type ServiceCardSlot = "kitchen" | "wardrobe" | "bathroom" | "tvpanel";

export interface ServiceCardImageDoc {
  slot: ServiceCardSlot;
  publicId: string;
  url: string;
  width: number;
  height: number;
}

const ServiceCardImageSchema = new Schema(
  {
    slot: {
      type: String,
      enum: ["kitchen", "wardrobe", "bathroom", "tvpanel"],
      required: true,
      unique: true,
    },
    // Cloudinary identifiers — the image bytes live on Cloudinary, not this
    // server; publicId is only needed to replace/delete the asset later.
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { timestamps: true }
);

export const ServiceCardImageModel = model<ServiceCardImageDoc>("ServiceCardImage", ServiceCardImageSchema);
