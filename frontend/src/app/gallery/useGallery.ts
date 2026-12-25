"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { KITCHEN_GALLERY, WARDROBE_GALLERY, type GalleryItem } from "@/lib/galleryData";

interface ApiGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
}

function resolveItems(items: ApiGalleryItem[]): GalleryItem[] {
  return items.map((item) => ({
    src: item.src,
    alt: item.alt,
    caption: item.caption,
    tag: item.tag,
    width: item.width,
    height: item.height,
  }));
}

/** Fetches all four galleries from the backend once per page load, same
 * fetch-with-static-fallback contract as the calculator's pricing fetch —
 * renders the static snapshot immediately, swaps in the live,
 * admin-editable photos if the backend responds in time, and simply stays
 * on the static set (never an empty gallery) if it doesn't. Bathroom and TV
 * Panel have no static fixture set (those are admin-only, Cloudinary-hosted
 * photos from day one), so they simply start empty until the admin adds
 * some. */
export function useGallery() {
  const [kitchen, setKitchen] = useState<GalleryItem[]>(KITCHEN_GALLERY);
  const [wardrobe, setWardrobe] = useState<GalleryItem[]>(WARDROBE_GALLERY);
  const [bathroom, setBathroom] = useState<GalleryItem[]>([]);
  const [tvpanel, setTvpanel] = useState<GalleryItem[]>([]);

  useEffect(() => {
    let cancelled = false;

    apiFetch<ApiGalleryItem[]>("/api/gallery?kind=kitchen")
      .then((items) => {
        if (!cancelled && items.length > 0) setKitchen(resolveItems(items));
      })
      .catch((err) => console.warn("[gallery] kitchen falling back to static set:", err));

    apiFetch<ApiGalleryItem[]>("/api/gallery?kind=wardrobe")
      .then((items) => {
        if (!cancelled && items.length > 0) setWardrobe(resolveItems(items));
      })
      .catch((err) => console.warn("[gallery] wardrobe falling back to static set:", err));

    apiFetch<ApiGalleryItem[]>("/api/gallery?kind=bathroom")
      .then((items) => {
        if (!cancelled) setBathroom(resolveItems(items));
      })
      .catch((err) => console.warn("[gallery] bathroom fetch failed:", err));

    apiFetch<ApiGalleryItem[]>("/api/gallery?kind=tvpanel")
      .then((items) => {
        if (!cancelled) setTvpanel(resolveItems(items));
      })
      .catch((err) => console.warn("[gallery] tv panel fetch failed:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  return { kitchen, wardrobe, bathroom, tvpanel };
}
