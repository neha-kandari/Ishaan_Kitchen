"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { KITCHEN_FIXTURES, WARDROBE_FIXTURES } from "@/lib/fixturesData";
import type { FixtureCategory } from "@/components/FixtureGallery";

/** Fetches both fixture libraries from the backend once per page load, same
 * fetch-with-static-fallback contract as the gallery's useGallery hook —
 * renders the static snapshot immediately, swaps in the live, admin-edited
 * set (archive/delete/reorder reflected) if the backend responds in time,
 * and simply stays on the static set if it doesn't. */
export function useFixtures() {
  const [kitchen, setKitchen] = useState<FixtureCategory[]>(KITCHEN_FIXTURES);
  const [wardrobe, setWardrobe] = useState<FixtureCategory[]>(WARDROBE_FIXTURES);

  useEffect(() => {
    let cancelled = false;

    apiFetch<FixtureCategory[]>("/api/fixtures?kind=kitchen")
      .then((cats) => {
        if (!cancelled && cats.length > 0) setKitchen(cats);
      })
      .catch((err) => console.warn("[fixtures] kitchen falling back to static set:", err));

    apiFetch<FixtureCategory[]>("/api/fixtures?kind=wardrobe")
      .then((cats) => {
        if (!cancelled && cats.length > 0) setWardrobe(cats);
      })
      .catch((err) => console.warn("[fixtures] wardrobe falling back to static set:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  return { kitchen, wardrobe };
}
