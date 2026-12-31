/**
 * One-off, safely re-runnable seed: brings the 63 kitchen/wardrobe photos
 * that the live site has always shown from a static fixture
 * (frontend/src/lib/galleryData.ts, served via Cloudinary URLs baked into
 * frontend/src/lib/cloudinaryManifest.json) into the GalleryImage
 * collection, so they become visible and manageable (archive/delete/
 * reorder/edit caption) from the admin Gallery page instead of only
 * existing as a hardcoded frontend fallback. Upserts by publicId, so
 * re-running is a no-op after the first run. Re-run any time via
 * `npm run seed:gallery`.
 */
import "../src/config/env.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { GalleryImageModel } from "../src/models/GalleryImage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const KITCHEN_COUNT = 42;
const WARDROBE_COUNT = 21;

// Mirrors frontend/src/lib/galleryData.ts's DIMENSIONS table exactly — kept
// as a literal copy (not imported) since the admin backend and the Next.js
// frontend are separate TypeScript projects.
const DIMENSIONS: Record<string, [number, number]> = {
  "kitchen-01": [1599, 893], "kitchen-02": [1204, 1599], "kitchen-03": [1600, 900],
  "kitchen-04": [1280, 960], "kitchen-05": [1280, 960], "kitchen-06": [1600, 900],
  "kitchen-07": [1600, 900], "kitchen-08": [1600, 900], "kitchen-09": [1600, 900],
  "kitchen-10": [8160, 6144], "kitchen-11": [963, 1280], "kitchen-12": [3024, 4032],
  "kitchen-13": [963, 1280], "kitchen-14": [1280, 960], "kitchen-15": [963, 1280],
  "kitchen-16": [960, 1280], "kitchen-17": [768, 1130], "kitchen-18": [574, 1102],
  "kitchen-19": [1200, 1600], "kitchen-20": [899, 1599], "kitchen-21": [899, 1599],
  "kitchen-22": [3024, 4032], "kitchen-23": [1920, 1080], "kitchen-24": [3024, 4032],
  "kitchen-25": [1280, 960], "kitchen-26": [1600, 1200], "kitchen-27": [863, 633],
  "kitchen-28": [1217, 786], "kitchen-29": [1600, 900], "kitchen-30": [1600, 900],
  "kitchen-31": [1600, 797], "kitchen-32": [1600, 864], "kitchen-33": [1600, 847],
  "kitchen-34": [8160, 6144], "kitchen-35": [574, 1102], "kitchen-36": [1600, 1204],
  "kitchen-37": [1600, 1204], "kitchen-38": [8160, 6144], "kitchen-39": [1327, 681],
  "kitchen-40": [1200, 1600], "kitchen-41": [1600, 900], "kitchen-42": [1600, 900],
  "wardrobe-01": [812, 819], "wardrobe-02": [1280, 720], "wardrobe-03": [648, 1152],
  "wardrobe-04": [1400, 941], "wardrobe-05": [1305, 932], "wardrobe-06": [1346, 930],
  "wardrobe-07": [1600, 900], "wardrobe-08": [585, 1040], "wardrobe-09": [585, 1040],
  "wardrobe-10": [1040, 585], "wardrobe-11": [1040, 585], "wardrobe-12": [1204, 1528],
  "wardrobe-13": [964, 1280], "wardrobe-14": [964, 1280], "wardrobe-15": [768, 1130],
  "wardrobe-16": [960, 1280], "wardrobe-17": [1600, 1343], "wardrobe-18": [640, 640],
  "wardrobe-19": [1280, 720], "wardrobe-20": [1280, 720], "wardrobe-21": [1280, 720],
};

const manifestPath = path.resolve(__dirname, "../../frontend/src/lib/cloudinaryManifest.json");
const manifest: Record<string, string> = JSON.parse(readFileSync(manifestPath, "utf8"));

function entriesFor(type: "kitchen" | "wardrobe", count: number, label: string) {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const padded = String(n).padStart(2, "0");
    const key = `${type}-${padded}`;
    const localPath = `/gallery/${type}/${key}.jpg`;
    const url = manifest[localPath];
    if (!url) throw new Error(`Missing manifest entry for ${localPath}`);
    const [width, height] = DIMENSIONS[key];
    return {
      kind: type,
      publicId: `ishaan-kitchen/gallery/${type}/${key}`,
      url,
      alt: `${label} project ${n}`,
      caption: `${label} ${n}`,
      tag: "Completed Project",
      width,
      height,
      order: i,
      archived: false,
    };
  });
}

async function seed() {
  await mongoose.connect(env.mongodbUri);
  console.log("[seed:gallery] connected to MongoDB");

  const entries = [
    ...entriesFor("kitchen", KITCHEN_COUNT, "Kitchen"),
    ...entriesFor("wardrobe", WARDROBE_COUNT, "Wardrobe"),
  ];

  for (const entry of entries) {
    await GalleryImageModel.findOneAndUpdate({ publicId: entry.publicId }, entry, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }
  console.log(`[seed:gallery] upserted ${entries.length} gallery images`);

  await mongoose.disconnect();
  console.log("[seed:gallery] done");
}

seed().catch((err) => {
  console.error("[seed:gallery] failed:", err);
  process.exit(1);
});
