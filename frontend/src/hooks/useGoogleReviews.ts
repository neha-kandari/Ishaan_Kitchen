"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { FALLBACK_REVIEWS, type GoogleReviewsData } from "@/lib/googleReviewsData";

/** Fetches live Google reviews from the backend (which itself caches the
 * Places API response for 12h) once per page load. Renders the static
 * snapshot immediately and swaps in the live data if the backend responds
 * in time — same fetch-with-fallback contract as the rest of the site. */
export function useGoogleReviews() {
  const [data, setData] = useState<GoogleReviewsData>(FALLBACK_REVIEWS);

  useEffect(() => {
    let cancelled = false;

    apiFetch<GoogleReviewsData>("/api/reviews")
      .then((result) => {
        if (!cancelled && result.reviews.length > 0) setData(result);
      })
      .catch((err) => console.warn("[reviews] falling back to static snapshot:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  return data;
}
