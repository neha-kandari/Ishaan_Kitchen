import { cld } from "./cloudinary";

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
}

const KITCHEN_COUNT = 42;
const WARDROBE_COUNT = 21;

// Each photo's actual pixel dimensions, so the gallery grid can size every
// tile to its own natural aspect ratio instead of forcing a square crop
// (which left black letterboxing around non-square shots).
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

function buildGallery(
  type: "kitchen" | "wardrobe",
  count: number,
  label: string
): GalleryItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const padded = String(n).padStart(2, "0");
    const [width, height] = DIMENSIONS[`${type}-${padded}`];
    return {
      src: cld(`/gallery/${type}/${type}-${padded}.jpg`),
      alt: `${label} project ${n}`,
      caption: `${label} ${n}`,
      tag: "Completed Project",
      width,
      height,
    };
  });
}

export const KITCHEN_GALLERY = buildGallery("kitchen", KITCHEN_COUNT, "Kitchen");
export const WARDROBE_GALLERY = buildGallery("wardrobe", WARDROBE_COUNT, "Wardrobe");

// A spread-out sample (not just the first N) so the homepage teaser carousel
// shows variety rather than a run of photos taken back-to-back.
function sample(items: GalleryItem[], count: number): GalleryItem[] {
  if (items.length <= count) return items;
  const step = items.length / count;
  return Array.from({ length: count }, (_, i) => items[Math.floor(i * step)]);
}

export const FEATURED_KITCHEN = sample(KITCHEN_GALLERY, 8);
export const FEATURED_WARDROBE = sample(WARDROBE_GALLERY, 8);
