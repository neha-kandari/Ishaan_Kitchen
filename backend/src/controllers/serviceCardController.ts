import { z } from "zod";
import type { Request, Response } from "express";
import { ServiceCardImageModel, type ServiceCardSlot } from "../models/ServiceCardImage.js";
import { deleteCloudinaryImage, uploadImage } from "../storage/cloudinaryUpload.js";

const slotSchema = z.enum(["kitchen", "wardrobe", "bathroom", "tvpanel"]);
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function toPublicShape(doc: { slot: ServiceCardSlot; url: string; width: number; height: number }) {
  return { slot: doc.slot, src: doc.url, width: doc.width, height: doc.height };
}

/** The four homepage "What We Offer" card images — a fixed set of named
 * slots (not an open-ended list like the Gallery), so the live site only
 * ever needs however many of the four have actually been overridden here;
 * the rest keep using the frontend's own built-in default image. */
export async function listServiceCards(_req: Request, res: Response): Promise<void> {
  const images = await ServiceCardImageModel.find().lean();
  res.json(images.map(toPublicShape));
}

export async function listAdminServiceCards(_req: Request, res: Response): Promise<void> {
  const images = await ServiceCardImageModel.find().lean();
  res.json(
    images.map((doc) => ({
      ...toPublicShape(doc),
      publicId: doc.publicId,
    }))
  );
}

export async function updateServiceCardImage(req: Request, res: Response): Promise<void> {
  const slot = slotSchema.parse(req.params.slot);
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Missing image file" });
    return;
  }
  if (!ALLOWED_MIME.has(file.mimetype)) {
    res.status(400).json({ error: "Unsupported image type — use JPEG, PNG, or WebP" });
    return;
  }

  const existing = await ServiceCardImageModel.findOne({ slot });

  let uploaded;
  try {
    uploaded = await uploadImage(file.buffer, "service-cards", slot);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Upload to Cloudinary failed" });
    return;
  }

  const doc = await ServiceCardImageModel.findOneAndUpdate(
    { slot },
    { slot, publicId: uploaded.publicId, url: uploaded.url, width: uploaded.width, height: uploaded.height },
    { upsert: true, new: true }
  );

  if (existing && existing.publicId !== uploaded.publicId) {
    await deleteCloudinaryImage(existing.publicId);
  }

  res.json({ ...toPublicShape(doc), publicId: doc.publicId });
}

export async function deleteServiceCardImage(req: Request, res: Response): Promise<void> {
  const slot = slotSchema.parse(req.params.slot);
  const doc = await ServiceCardImageModel.findOne({ slot });
  if (!doc) {
    res.status(404).json({ error: "No custom image set for this slot" });
    return;
  }
  await deleteCloudinaryImage(doc.publicId);
  await doc.deleteOne();
  res.status(204).send();
}
