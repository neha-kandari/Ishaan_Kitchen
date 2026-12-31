import { env } from "../config/env.js";

export interface GoogleReview {
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string;
}

export interface GoogleReviewsResult {
  rating: number;
  userRatingCount: number;
  placeUrl: string;
  reviews: GoogleReview[];
}

interface PlacesApiReview {
  authorAttribution?: { displayName?: string; photoUri?: string };
  rating?: number;
  text?: { text?: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
}

interface PlacesApiResponse {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: PlacesApiReview[];
}

const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
let cache: { data: GoogleReviewsResult; fetchedAt: number } | null = null;

/** Google's "n" shorthand for "and" is common enough across these reviews
 * (e.g. "kitchen n wardrobes") to normalize on the way out, alongside
 * collapsing the raw line breaks/whitespace Places returns. */
function cleanReviewText(raw: string): string {
  return raw
    .replace(/\r\n|\r|\n/g, " ")
    .replace(/ n (?=[a-z])/gi, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function getGoogleReviews(): Promise<GoogleReviewsResult | null> {
  if (!env.googlePlacesApiKey || !env.googlePlaceId) return null;

  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const res = await fetch(`https://places.googleapis.com/v1/places/${env.googlePlaceId}`, {
    headers: {
      "X-Goog-Api-Key": env.googlePlacesApiKey,
      "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
    },
  });

  if (!res.ok) {
    if (cache) return cache.data;
    throw new Error(`Google Places API request failed with status ${res.status}`);
  }

  const data = (await res.json()) as PlacesApiResponse;

  const result: GoogleReviewsResult = {
    rating: data.rating ?? 0,
    userRatingCount: data.userRatingCount ?? 0,
    placeUrl: data.googleMapsUri ?? `https://search.google.com/local/writereview?placeid=${env.googlePlaceId}`,
    reviews: (data.reviews ?? []).map((r) => ({
      authorName: r.authorAttribution?.displayName ?? "Google user",
      authorPhotoUrl: r.authorAttribution?.photoUri,
      rating: r.rating ?? 5,
      text: cleanReviewText(r.text?.text ?? ""),
      relativeTime: r.relativePublishTimeDescription ?? "",
      publishTime: r.publishTime ?? "",
    })),
  };

  cache = { data: result, fetchedAt: Date.now() };
  return result;
}
