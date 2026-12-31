import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Request, Response } from "express";
import { GalleryImageModel } from "../models/GalleryImage.js";
import { deleteGalleryImageAsset, uploadGalleryImage } from "../storage/cloudinaryUpload.js";

const kindSchema = z.enum(["kitchen", "wardrobe", "bathroom", "tvpanel"]);

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function toPublicShape(doc: {
  _id: unknown;
  url: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
}) {
  return {
    id: String(doc._id),
    src: doc.url,
    alt: doc.alt,
    caption: doc.caption,
    tag: doc.tag,
    width: doc.width,
    height: doc.height,
  };
}

export async function listGallery(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const images = await GalleryImageModel.find({ kind, archived: { $ne: true } })
    .sort({ order: 1, createdAt: 1 })
    .lean();
  res.json(images.map(toPublicShape));
}

export async function listAdminGallery(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const images = await GalleryImageModel.find({ kind }).sort({ order: 1, createdAt: 1 }).lean();
  res.json(
    images.map((doc) => ({
      ...toPublicShape(doc),
      order: doc.order,
      archived: Boolean(doc.archived),
    }))
  );
}

const createMetaSchema = z.object({
  kind: kindSchema,
  alt: z.string().min(1).max(300),
  caption: z.string().min(1).max(300),
  tag: z.string().min(1).max(100).default("Completed Project"),
});

export async function createGalleryImage(req: Request, res: Response): Promise<void> {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Missing image file" });
    return;
  }
  if (!ALLOWED_MIME.has(file.mimetype)) {
    res.status(400).json({ error: "Unsupported image type — use JPEG, PNG, or WebP" });
    return;
  }

  const meta = createMetaSchema.parse(req.body);

  let uploaded;
  try {
    uploaded = await uploadGalleryImage(file.buffer, meta.kind, randomUUID());
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Upload to Cloudinary failed" });
    return;
  }

  const count = await GalleryImageModel.countDocuments({ kind: meta.kind });
  const doc = await GalleryImageModel.create({
    kind: meta.kind,
    publicId: uploaded.publicId,
    url: uploaded.url,
    alt: meta.alt,
    caption: meta.caption,
    tag: meta.tag,
    width: uploaded.width,
    height: uploaded.height,
    order: count,
  });

  res.status(201).json({ ...toPublicShape(doc), order: doc.order, archived: Boolean(doc.archived) });
}

const updateMetaSchema = z.object({
  alt: z.string().min(1).max(300).optional(),
  caption: z.string().min(1).max(300).optional(),
  tag: z.string().min(1).max(100).optional(),
  order: z.coerce.number().int().optional(),
  // Not z.coerce.boolean() — multipart form fields arrive as strings, and
  // Boolean("false") is true in JS, which would make "unarchive" a no-op.
  archived: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export async function updateGalleryImage(req: Request, res: Response): Promise<void> {
  const doc = await GalleryImageModel.findById(req.params.id);
  if (!doc) {
    res.status(404).json({ error: "Image not found" });
    return;
  }

  const updates = updateMetaSchema.parse(req.body);
  Object.assign(doc, updates);

  const file = req.file;
  if (file) {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      res.status(400).json({ error: "Unsupported image type — use JPEG, PNG, or WebP" });
      return;
    }
    let uploaded;
    try {
      uploaded = await uploadGalleryImage(file.buffer, doc.kind, randomUUID());
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : "Upload to Cloudinary failed" });
      return;
    }
    const previousPublicId = doc.publicId;
    doc.publicId = uploaded.publicId;
    doc.url = uploaded.url;
    doc.width = uploaded.width;
    doc.height = uploaded.height;
    await deleteGalleryImageAsset(previousPublicId);
  }

  await doc.save();
  res.json({ ...toPublicShape(doc), order: doc.order, archived: Boolean(doc.archived) });
}

export async function deleteGalleryImage(req: Request, res: Response): Promise<void> {
  const doc = await GalleryImageModel.findById(req.params.id);
  if (!doc) {
    res.status(404).json({ error: "Image not found" });
    return;
  }
  await deleteGalleryImageAsset(doc.publicId);
  await doc.deleteOne();
  res.status(204).send();
}
