import { randomUUID } from "node:crypto";
import { z } from "zod";
import sharp from "sharp";
import type { Request, Response } from "express";
import { GalleryImageModel } from "../models/GalleryImage.js";
import {
  deleteGalleryBlob,
  getGalleryBlob,
  putGalleryBlob,
} from "../storage/galleryBlobs.js";

const kindSchema = z.enum(["kitchen", "wardrobe"]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function toPublicShape(doc: {
  _id: unknown;
  key: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
}) {
  return {
    id: String(doc._id),
    src: `/api/gallery/image/${doc.key}`,
    alt: doc.alt,
    caption: doc.caption,
    tag: doc.tag,
    width: doc.width,
    height: doc.height,
  };
}

export async function listGallery(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const images = await GalleryImageModel.find({ kind }).sort({ order: 1, createdAt: 1 }).lean();
  res.json(images.map(toPublicShape));
}

export async function listAdminGallery(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const images = await GalleryImageModel.find({ kind }).sort({ order: 1, createdAt: 1 }).lean();
  res.json(
    images.map((doc) => ({
      ...toPublicShape(doc),
      order: doc.order,
    }))
  );
}

export async function serveGalleryImage(
  _req: Request,
  res: Response,
  key: string
): Promise<void> {
  const blob = await getGalleryBlob(key);
  if (!blob) {
    res.status(404).json({ error: "Image not found" });
    return;
  }
  res.set("Content-Type", blob.contentType);
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(blob.data);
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
  const ext = EXT_BY_MIME[file.mimetype];
  if (!ext) {
    res.status(400).json({ error: "Unsupported image type — use JPEG, PNG, or WebP" });
    return;
  }

  const meta = createMetaSchema.parse(req.body);
  const metadata = await sharp(file.buffer).metadata();
  if (!metadata.width || !metadata.height) {
    res.status(400).json({ error: "Could not read image dimensions" });
    return;
  }

  const key = `${meta.kind}/${randomUUID()}.${ext}`;
  await putGalleryBlob(key, file.buffer, file.mimetype);

  const count = await GalleryImageModel.countDocuments({ kind: meta.kind });
  const doc = await GalleryImageModel.create({
    kind: meta.kind,
    key,
    contentType: file.mimetype,
    alt: meta.alt,
    caption: meta.caption,
    tag: meta.tag,
    width: metadata.width,
    height: metadata.height,
    order: count,
  });

  res.status(201).json({ ...toPublicShape(doc), order: doc.order });
}

const updateMetaSchema = z.object({
  alt: z.string().min(1).max(300).optional(),
  caption: z.string().min(1).max(300).optional(),
  tag: z.string().min(1).max(100).optional(),
  order: z.coerce.number().int().optional(),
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
    const ext = EXT_BY_MIME[file.mimetype];
    if (!ext) {
      res.status(400).json({ error: "Unsupported image type — use JPEG, PNG, or WebP" });
      return;
    }
    const metadata = await sharp(file.buffer).metadata();
    if (!metadata.width || !metadata.height) {
      res.status(400).json({ error: "Could not read image dimensions" });
      return;
    }
    const newKey = `${doc.kind}/${randomUUID()}.${ext}`;
    await putGalleryBlob(newKey, file.buffer, file.mimetype);
    await deleteGalleryBlob(doc.key);
    doc.key = newKey;
    doc.contentType = file.mimetype;
    doc.width = metadata.width;
    doc.height = metadata.height;
  }

  await doc.save();
  res.json({ ...toPublicShape(doc), order: doc.order });
}

export async function deleteGalleryImage(req: Request, res: Response): Promise<void> {
  const doc = await GalleryImageModel.findById(req.params.id);
  if (!doc) {
    res.status(404).json({ error: "Image not found" });
    return;
  }
  await deleteGalleryBlob(doc.key);
  await doc.deleteOne();
  res.status(204).send();
}
