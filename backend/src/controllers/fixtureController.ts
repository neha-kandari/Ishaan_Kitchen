import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Request, Response } from "express";
import { FixtureModel } from "../models/Fixture.js";
import { deleteCloudinaryImage, uploadImage } from "../storage/cloudinaryUpload.js";

const kindSchema = z.enum(["kitchen", "wardrobe"]);

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function toPublicShape(doc: { _id: unknown; url: string; alt: string }) {
  return { id: String(doc._id), src: doc.url, alt: doc.alt };
}

function toAdminShape(doc: {
  _id: unknown;
  url: string;
  alt: string;
  categorySlug: string;
  categoryLabel: string;
  categoryBlurb: string;
  categoryOrder: number;
  order: number;
  archived: boolean;
}) {
  return {
    id: String(doc._id),
    src: doc.url,
    alt: doc.alt,
    categorySlug: doc.categorySlug,
    categoryLabel: doc.categoryLabel,
    categoryBlurb: doc.categoryBlurb,
    categoryOrder: doc.categoryOrder,
    order: doc.order,
    archived: Boolean(doc.archived),
  };
}

// Public shape mirrors frontend/src/components/FixtureGallery.tsx's
// FixtureCategory[] prop exactly, so the page can drop the fetched result
// straight in without any reshaping.
export async function listFixtures(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const docs = await FixtureModel.find({ kind, archived: { $ne: true } })
    .sort({ categoryOrder: 1, order: 1, createdAt: 1 })
    .lean();

  const categories: { slug: string; label: string; blurb: string; images: { src: string; alt: string }[] }[] = [];
  const bySlug = new Map<string, (typeof categories)[number]>();
  for (const doc of docs) {
    let cat = bySlug.get(doc.categorySlug);
    if (!cat) {
      cat = { slug: doc.categorySlug, label: doc.categoryLabel, blurb: doc.categoryBlurb, images: [] };
      bySlug.set(doc.categorySlug, cat);
      categories.push(cat);
    }
    cat.images.push(toPublicShape(doc));
  }
  res.json(categories);
}

export async function listAdminFixtures(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.query.kind);
  const docs = await FixtureModel.find({ kind })
    .sort({ categoryOrder: 1, order: 1, createdAt: 1 })
    .lean();
  res.json(docs.map(toAdminShape));
}

const createMetaSchema = z.object({
  kind: kindSchema,
  categorySlug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
  categoryLabel: z.string().trim().min(1).max(100),
  categoryBlurb: z.string().trim().max(300).default(""),
  categoryOrder: z.coerce.number().int().optional(),
  alt: z.string().trim().min(1).max(200),
});

export async function createFixture(req: Request, res: Response): Promise<void> {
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
    uploaded = await uploadImage(file.buffer, `fixtures/${meta.kind}/${meta.categorySlug}`, randomUUID());
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Upload to Cloudinary failed" });
    return;
  }

  // New fixtures in an existing category inherit that category's current
  // label/blurb/order, so one admin adding a photo can't silently rename a
  // category out from under an existing one (explicit rename is the only
  // way to change those — see updateFixtureCategory below).
  const existing = await FixtureModel.findOne({ kind: meta.kind, categorySlug: meta.categorySlug }).lean();
  const categoryLabel = existing?.categoryLabel ?? meta.categoryLabel;
  const categoryBlurb = existing?.categoryBlurb ?? meta.categoryBlurb;
  const categoryOrder = meta.categoryOrder ?? existing?.categoryOrder ?? 0;

  const count = await FixtureModel.countDocuments({ kind: meta.kind, categorySlug: meta.categorySlug });
  const doc = await FixtureModel.create({
    kind: meta.kind,
    categorySlug: meta.categorySlug,
    categoryLabel,
    categoryBlurb,
    categoryOrder,
    publicId: uploaded.publicId,
    url: uploaded.url,
    alt: meta.alt,
    order: count,
  });

  res.status(201).json(toAdminShape(doc));
}

const updateMetaSchema = z.object({
  alt: z.string().trim().min(1).max(200).optional(),
  order: z.coerce.number().int().optional(),
  // Not z.coerce.boolean() — multipart form fields arrive as strings, and
  // Boolean("false") is true in JS, which would make "unarchive" a no-op.
  archived: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export async function updateFixture(req: Request, res: Response): Promise<void> {
  const doc = await FixtureModel.findById(req.params.id);
  if (!doc) {
    res.status(404).json({ error: "Fixture not found" });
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
      uploaded = await uploadImage(file.buffer, `fixtures/${doc.kind}/${doc.categorySlug}`, randomUUID());
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : "Upload to Cloudinary failed" });
      return;
    }
    const previousPublicId = doc.publicId;
    doc.publicId = uploaded.publicId;
    doc.url = uploaded.url;
    await deleteCloudinaryImage(previousPublicId);
  }

  await doc.save();
  res.json(toAdminShape(doc));
}

export async function deleteFixture(req: Request, res: Response): Promise<void> {
  const doc = await FixtureModel.findById(req.params.id);
  if (!doc) {
    res.status(404).json({ error: "Fixture not found" });
    return;
  }
  await deleteCloudinaryImage(doc.publicId);
  await doc.deleteOne();
  res.status(204).send();
}

const updateCategorySchema = z.object({
  categoryLabel: z.string().trim().min(1).max(100).optional(),
  categoryBlurb: z.string().trim().max(300).optional(),
  categoryOrder: z.coerce.number().int().optional(),
});

// Bulk-renames a category across every fixture that shares its slug — the
// one place category label/blurb/order actually get edited, since they're
// denormalized onto each fixture rather than kept in a separate collection.
export async function updateFixtureCategory(req: Request, res: Response): Promise<void> {
  const kind = kindSchema.parse(req.params.kind);
  const slug = req.params.slug;
  const updates = updateCategorySchema.parse(req.body);

  const $set: Record<string, unknown> = {};
  if (updates.categoryLabel !== undefined) $set.categoryLabel = updates.categoryLabel;
  if (updates.categoryBlurb !== undefined) $set.categoryBlurb = updates.categoryBlurb;
  if (updates.categoryOrder !== undefined) $set.categoryOrder = updates.categoryOrder;

  if (Object.keys($set).length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }

  const result = await FixtureModel.updateMany({ kind, categorySlug: slug }, { $set });
  if (result.matchedCount === 0) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json({ updated: result.modifiedCount });
}
