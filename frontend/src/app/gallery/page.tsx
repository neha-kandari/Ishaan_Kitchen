import type { Metadata } from "next";
import { Suspense } from "react";
import GalleryPageClient from "./GalleryPageClient";

export const metadata: Metadata = {
  title: "Gallery | Ishaan Kitchen",
  description:
    "The complete photo collection of Ishaan Kitchen's completed kitchen and wardrobe installations.",
};

export default function GalleryPage() {
  return (
    <Suspense fallback={null}>
      <GalleryPageClient />
    </Suspense>
  );
}
