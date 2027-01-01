/**
 * One-off, safely re-runnable seed: brings the 55 kitchen/wardrobe fixture
 * photos that the live /fixtures page has always shown from a static
 * fixture (frontend/src/app/fixtures/page.tsx, served via Cloudinary URLs
 * baked into frontend/src/lib/cloudinaryManifest.json) into the Fixture
 * collection, so they become visible and manageable (archive/delete/
 * reorder/edit) from the admin Fixtures page instead of only existing as a
 * hardcoded frontend fallback. Upserts by publicId, so re-running is a
 * no-op after the first run. Re-run any time via `npm run seed:fixtures`.
 */
import "../src/config/env.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { FixtureModel } from "../src/models/Fixture.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface CategoryDef {
  slug: string;
  label: string;
  blurb: string;
  images: { file: string; alt: string }[];
}

// Literal copy of frontend/src/app/fixtures/page.tsx's kitchenFixtures /
// wardrobeFixtures arrays — kept as a transcription, not an import, since
// the admin backend and the Next.js frontend are separate TypeScript
// projects.
const KITCHEN: CategoryDef[] = [
  {
    slug: "pantry-systems",
    label: "Pantry Systems",
    blurb: "Tall-unit pull-out pantries that bring every shelf within reach.",
    images: [
      { file: "LEGRABOX-SPACE-TOWER__72000.webp", alt: "Tall pantry pull-out system" },
      { file: "Untitleddesign_4_8da836f4-3d8c-4aa8-9e0d-6237ba658082.jpg.webp", alt: "Pantry storage tower detail" },
      { file: "product.jpeg", alt: "Pantry pull-out basket system" },
    ],
  },
  {
    slug: "bottle-pull-out",
    label: "Bottle Pull-Out",
    blurb: "Slim pull-out racks built into base units for bottles and jars.",
    images: [
      { file: "BOX1890_AA_FOT_FO_BAU_-SALL_-APR6I_-V1_16-9.jpg", alt: "Base unit bottle pull-out" },
      { file: "ChatGPT-Image-May-29-2026-11_14_05-AM-1000x1000.png", alt: "Bottle pull-out rack rendering" },
      { file: "hettich-bottle-pullout-sizes-bangalore.jpg.webp", alt: "Bottle pull-out size options" },
    ],
  },
  {
    slug: "corner-system",
    label: "Corner Systems",
    blurb: "Carousel and swing-out units that reclaim blind corner space.",
    images: [
      { file: "388364389magic-corner-kitchen-designs-for-your-home.jpg", alt: "Magic corner kitchen unit" },
      { file: "Blum-space-corner-f.i.webp", alt: "Space corner pull-out system" },
      { file: "Untitleddesign_3_599940f8-c503-4aa8-abcf-8bc8182b3036.jpg.webp", alt: "Corner carousel unit detail" },
      {
        file: "corner-cabinet-pull-out-system-smart-kitchen-storage-modern-kidney-shaped-shelves-maximizing-space-accessibility-421021022.jpg.webp",
        alt: "Kidney-shaped corner shelves",
      },
    ],
  },
  {
    slug: "handle-profile",
    label: "Handle Profiles",
    blurb: "Gola and edge-pull profiles for a seamless, handle-free face.",
    images: [
      { file: "aluminum-handles-500x500.png.webp", alt: "Aluminium handle profile" },
      { file: "blogimage148443196zinc-alloy.jpg", alt: "Zinc alloy handle" },
      { file: "horizontal-gola-profile-7.webp", alt: "Horizontal gola profile" },
      { file: "modular-kitchen-profile-handle.jpg", alt: "Modular kitchen profile handle" },
    ],
  },
  {
    slug: "hinges",
    label: "Hinges",
    blurb: "Soft-close hinges engineered for a quiet, controlled action.",
    images: [
      { file: "51xIaYY54ZL.jpg", alt: "Soft-close cabinet hinge" },
      { file: "9243043.jpg.webp", alt: "Concealed cabinet hinge" },
      {
        file: "hettich-sensys-8657i-hinge-wide-angle-165-degree-soft-close-2222369780-o9cxjk1j.jpg.avif",
        alt: "Wide-angle 165-degree soft-close hinge",
      },
    ],
  },
  {
    slug: "kitchen-drawers",
    label: "Drawer Systems",
    blurb: "Full-extension drawer systems with a soft-close glide.",
    images: [
      { file: "1200Wx1200H-Atira-FA144-RE-ath-shop.png.jpeg", alt: "Full-extension drawer system" },
      { file: "61uZZ4uE2tL._AC_UF1000,1000_QL80_.jpg", alt: "Soft-close drawer channel" },
      { file: "ME18652764_AA_FOT_FO_BAU_-SALL_-AMC_-V1_4-3.jpg", alt: "Deep drawer box system" },
    ],
  },
  {
    slug: "rolling-shutter",
    label: "Rolling Shutters",
    blurb: "Tambour shutters that conceal appliances without swinging doors.",
    images: [
      { file: "41Mkaj5UxOL._AC_UF894,1000_QL80_.jpg", alt: "Tambour rolling shutter unit" },
      { file: "75.png", alt: "Rolling shutter cabinet detail" },
      { file: "76.png", alt: "Rolling shutter mechanism" },
      { file: "Gemini_Generated_Image_csxm7ccsxm7ccsxm_7_11zon.jpg", alt: "Appliance garage with rolling shutter" },
    ],
  },
  {
    slug: "uplifters",
    label: "Uplifter Systems",
    blurb: "Lift-up mechanisms for wall units that open with a single hand.",
    images: [
      { file: "51bN3VgYmEL._AC_UF350,350_QL80_.jpg", alt: "Wall unit lift-up mechanism" },
      { file: "blum_kla0476_aa_fot_fo_bau_-sall_-aof4_-v1_3-2.jpg", alt: "Lift-up fitting, folding arm" },
      { file: "blum_kla0496_aa_fot_fo_bau_-sall_-aof4_-v1_4-3.jpg", alt: "Lift-up fitting detail" },
      { file: "blum_kla0596_aa_fot_fo_bau_-sall_-al_-v1_3-2.jpg", alt: "Aventos lift system" },
      { file: "blum_kla0645_aa_fot_fo_bau_-sall_-al_-v1_4-3.jpg", alt: "Aventos lift system, wide" },
      { file: "me59769959_aa_fot_fo_bau_-sall_-amc_-v1_4-3.jpg", alt: "Wall cabinet uplifter in use" },
    ],
  },
  {
    slug: "others",
    label: "Specialty Fittings",
    blurb: "Cutlery trays, waste bins and small fittings that round out a kitchen.",
    images: [
      {
        file: "1-wicker-basket-for-modular-kitchen-pull-out-basket-for-onion-original-imagx8pvqhb2fsby.jpeg.webp",
        alt: "Wicker pull-out basket",
      },
      { file: "41jISgm7UQL.jpg", alt: "Kitchen cutlery organiser" },
      { file: "610LN+5HhJL._AC_UF894,1000_QL80_.jpg", alt: "Pull-out waste bin system" },
      { file: "HT_920616100_1a.webp", alt: "Kitchen fitting accessory" },
      { file: "Kitchen-Pulldown-System-Glass-01.jpg", alt: "Pull-down glass cabinet system" },
      { file: "dbr-dustbin-22l.jpg", alt: "Built-in dustbin unit" },
      { file: "kitchen-cutlery-tray.JPG", alt: "Cutlery tray insert" },
    ],
  },
];

const WARDROBE: CategoryDef[] = [
  {
    slug: "hardware",
    label: "Hardware & Channels",
    blurb: "Telescopic channels and running gear built for daily use.",
    images: [
      {
        file: "3_Hettich_Quadro_channel_v6_shots_1673ba96-43b4-40b0-9377-92606cff8b9f.webp",
        alt: "Telescopic drawer channel",
      },
      { file: "51xIaYY54ZL.jpg", alt: "Soft-close wardrobe hinge" },
      { file: "hettich-ka-4532-german-telescopic-channel-soft-close-35kg-zinc.jpg.webp", alt: "German telescopic soft-close channel" },
    ],
  },
  {
    slug: "sliding-fittings",
    label: "Sliding Door Fittings",
    blurb: "Soft-close sliding door systems for space-efficient wardrobes.",
    images: [
      { file: "800x800.webp", alt: "Sliding wardrobe door fitting" },
      { file: "Aristo-Crystal-CRL-5.jpeg", alt: "Crystal sliding door system" },
      { file: "Topline-L-3Door.jpg", alt: "Three-door sliding wardrobe track" },
      { file: "custom-wardrobe-design-bangalore.jpg", alt: "Custom sliding wardrobe design" },
      { file: "hettich-double-door-sliding-fitting-500x500.jpg.webp", alt: "Double-door sliding fitting" },
      { file: "product-jpeg-250x250.jpg.webp", alt: "Sliding door fitting hardware" },
    ],
  },
  {
    slug: "wardrobe-accessories",
    label: "Wardrobe Accessories",
    blurb: "Pull-out racks, lifts and baskets that organise every shelf.",
    images: [
      { file: "14.jpg", alt: "Wardrobe organiser accessory" },
      { file: "500mm-hettich-9339723-clothes-holder.jpg", alt: "Pull-out clothes holder" },
      { file: "9339663.jpg.webp", alt: "Wardrobe pull-out accessory" },
      { file: "9352795-Conero-Kleiderlift-Milieu-shop.jpg", alt: "Clothes lift mechanism" },
      { file: "Decoration-shelf-1.jpg", alt: "Wardrobe decoration shelf" },
      { file: "Leather-side-basket-1.jpg", alt: "Leather-finish side basket" },
      { file: "Trouser-Rack-1.jpg", alt: "Pull-out trouser rack" },
      { file: "Untitled_design_9a5fcb5e-d8bc-4396-898a-193f5352e03a.jpg.webp", alt: "Wardrobe accessory detail" },
      { file: "dp-img-1.JPG", alt: "Wardrobe accessory fitting" },
    ],
  },
];

const manifestPath = path.resolve(__dirname, "../../frontend/src/lib/cloudinaryManifest.json");
const manifest: Record<string, string> = JSON.parse(readFileSync(manifestPath, "utf8"));

// Cloudinary delivery URLs are "/upload/v<version>/<publicId>.<ext>" — the
// public_id itself excludes that trailing extension.
function publicIdFromUrl(url: string): string {
  const afterUpload = url.split("/upload/")[1] ?? "";
  const withoutVersion = afterUpload.replace(/^v\d+\//, "");
  return withoutVersion.replace(/\.[a-zA-Z0-9]+$/, "");
}

function entriesFor(kind: "kitchen" | "wardrobe", categories: CategoryDef[]) {
  return categories.flatMap((cat, categoryOrder) =>
    cat.images.map((img, order) => {
      const localPath = `/fixtures/${kind}/${cat.slug}/${img.file}`;
      const url = manifest[localPath];
      if (!url) throw new Error(`Missing manifest entry for ${localPath}`);
      return {
        kind,
        categorySlug: cat.slug,
        categoryLabel: cat.label,
        categoryBlurb: cat.blurb,
        categoryOrder,
        publicId: publicIdFromUrl(url),
        url,
        alt: img.alt,
        order,
        archived: false,
      };
    })
  );
}

async function seed() {
  await mongoose.connect(env.mongodbUri);
  console.log("[seed:fixtures] connected to MongoDB");

  const entries = [...entriesFor("kitchen", KITCHEN), ...entriesFor("wardrobe", WARDROBE)];

  for (const entry of entries) {
    await FixtureModel.findOneAndUpdate({ publicId: entry.publicId }, entry, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }
  console.log(`[seed:fixtures] upserted ${entries.length} fixtures`);

  await mongoose.disconnect();
  console.log("[seed:fixtures] done");
}

seed().catch((err) => {
  console.error("[seed:fixtures] failed:", err);
  process.exit(1);
});
