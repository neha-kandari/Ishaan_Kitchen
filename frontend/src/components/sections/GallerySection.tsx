"use client";

import { useState } from "react";
import Link from "next/link";
import GalleryCarousel3D from "@/components/GalleryCarousel3D";
import { FEATURED_KITCHEN, FEATURED_WARDROBE } from "@/lib/galleryData";

const CATEGORIES = ["Kitchen", "Wardrobe"] as const;
type Category = (typeof CATEGORIES)[number];

const FEATURED_BY_CATEGORY: Record<Category, typeof FEATURED_KITCHEN> = {
  Kitchen: FEATURED_KITCHEN,
  Wardrobe: FEATURED_WARDROBE,
};

export default function GallerySection() {
  const [category, setCategory] = useState<Category>("Kitchen");
  const items = FEATURED_BY_CATEGORY[category];

  return (
    <section id="gallery" className="border-b border-ink/10 bg-cream py-10 md:py-14">
      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6 md:mb-8">
          <div>
            <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              06 — Gallery
            </p>
            <h2 className="font-serif font-light leading-[1.05] text-ink text-[clamp(1.9rem,4vw,3.4rem)]">
              Moments, captured <em>in stone and wood.</em>
            </h2>
          </div>

          <div className="flex gap-0.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                data-cursor="open"
                className={`px-5 py-2.5 text-[9.5px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  category === c
                    ? "bg-ink text-cream"
                    : "border border-ink/20 text-ink/50 hover:border-ink/40"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <GalleryCarousel3D key={category} items={items} />

        <div className="mt-7 flex justify-center md:mt-9">
          <Link
            href={`/gallery?type=${category.toLowerCase()}`}
            data-cursor="open"
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-ink px-9 py-4 text-[12px] font-normal uppercase tracking-[0.22em] text-cream shadow-[0_8px_28px_rgba(30,14,6,0.28)] transition-transform duration-300 hover:scale-[1.03] hover:shadow-[0_10px_34px_rgba(30,14,6,0.36)]"
          >
            Explore Full Gallery
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
