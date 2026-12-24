/**
 * One-off migration: uploads the project's existing static gallery photos
 * (frontend/public/gallery/{kitchen,wardrobe}/*.jpg) into Netlify Blobs and
 * creates matching GalleryImage documents, so the admin-editable gallery
 * starts out populated with exactly what the site already shows instead of
 * going live empty. Re-running clears each kind's collection first, so it's
 * safe to run again (e.g. after a mistake) as long as no admin-added photos
 * exist yet that you want to keep.
 *
 * Requires NETLIFY_AUTH_TOKEN in the environment (a personal access token —
 * not committed anywhere); MONGODB_URI comes from the usual .env.
 *
 * Usage: NETLIFY_AUTH_TOKEN=... npx tsx scripts/migrateGallery.ts
 */
import "../src/config/env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import sharp from "sharp";
import { getStore } from "@netlify/blobs";
import { env } from "../src/config/env.js";
import { GalleryImageModel } from "../src/models/GalleryImage.js";

const SITE_ID = "ed1e4dbd-c0ca-46e0-8ff1-bad1c0f3d293"; // ishaan-kitchen-backend
const GALLERY_ROOT = path.resolve(import.meta.dirname, "../../frontend/public/gallery");

const KINDS: { kind: "kitchen" | "wardrobe"; count: number; label: string }[] = [
  { kind: "kitchen", count: 42, label: "Kitchen" },
  { kind: "wardrobe", count: 21, label: "Wardrobe" },
];

async function main() {
  const token = process.env.NETLIFY_AUTH_TOKEN;
  if (!token) {
    throw new Error("Set NETLIFY_AUTH_TOKEN in the environment before running this script");
  }

  const store = getStore({ name: "gallery-images", siteID: SITE_ID, token });

  await mongoose.connect(env.mongodbUri);
  console.log("[migrate] connected to MongoDB");

  for (const { kind, count, label } of KINDS) {
    await GalleryImageModel.deleteMany({ kind });
    console.log(`[migrate] cleared existing ${kind} gallery docs`);

    for (let i = 1; i <= count; i++) {
      const n = i;
      const padded = String(n).padStart(2, "0");
      const filePath = path.join(GALLERY_ROOT, kind, `${kind}-${padded}.jpg`);
      const original = await readFile(filePath);

      const resized = await sharp(original)
        .resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toBuffer();
      const metadata = await sharp(resized).metadata();

      const key = `${kind}/${randomUUID()}.jpg`;
      await store.set(key, new Blob([resized]), { metadata: { contentType: "image/jpeg" } });

      await GalleryImageModel.create({
        kind,
        key,
        contentType: "image/jpeg",
        alt: `${label} project ${n}`,
        caption: `${label} ${n}`,
        tag: "Completed Project",
        width: metadata.width,
        height: metadata.height,
        order: i - 1,
      });

      console.log(`[migrate] ${kind} ${n}/${count} uploaded (${resized.length} bytes)`);
    }
  }

  await mongoose.disconnect();
  console.log("[migrate] done");
}

main().catch((err) => {
  console.error("[migrate] failed:", err);
  process.exit(1);
});
