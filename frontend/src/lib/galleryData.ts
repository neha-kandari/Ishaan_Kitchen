export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  tag: string;
}

const KITCHEN_COUNT = 42;
const WARDROBE_COUNT = 21;

function buildGallery(
  type: "kitchen" | "wardrobe",
  count: number,
  label: string
): GalleryItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const padded = String(n).padStart(2, "0");
    return {
      src: `/gallery/${type}/${type}-${padded}.jpg`,
      alt: `${label} project ${n}`,
      caption: `${label} ${n}`,
      tag: "Completed Project",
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
