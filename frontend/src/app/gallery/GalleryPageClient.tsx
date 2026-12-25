"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Reveal from "@/components/Reveal";
import MediaLightbox from "@/components/MediaLightbox";
import { useGallery } from "./useGallery";

const CATEGORIES = ["Kitchen", "Wardrobe", "Bathroom", "TV Panel"] as const;
type Category = (typeof CATEGORIES)[number];

const TYPE_PARAM_TO_CATEGORY: Record<string, Category> = {
  kitchen: "Kitchen",
  wardrobe: "Wardrobe",
  bathroom: "Bathroom",
  tvpanel: "TV Panel",
};

const PAGE_SIZE = 16;

export default function GalleryPageClient() {
  const searchParams = useSearchParams();
  const initial: Category = TYPE_PARAM_TO_CATEGORY[searchParams.get("type") ?? ""] ?? "Kitchen";
  const [category, setCategory] = useState<Category>(initial);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { kitchen, wardrobe, bathroom, tvpanel } = useGallery();
  const itemsByCategory: Record<Category, typeof kitchen> = {
    Kitchen: kitchen,
    Wardrobe: wardrobe,
    Bathroom: bathroom,
    "TV Panel": tvpanel,
  };
  const items = itemsByCategory[category];
  const visibleItems = useMemo(() => items.slice(0, visibleCount), [items, visibleCount]);
  const hero = items[0];

  const selectCategory = (c: Category) => {
    setCategory(c);
    setLightboxIdx(null);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="bg-cream">
      {/* Hero — some categories (Bathroom, TV Panel) may not have any
      admin-added photos yet, so the background image is optional. */}
      <div className="relative h-[46vh] min-h-[320px] overflow-hidden bg-ink md:h-[56vh]">
        {hero && (
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/20" />

        <div className="absolute left-0 top-0 p-6 md:p-10">
          <Link
            href="/"
            data-cursor="open"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-cream/80 transition-colors hover:text-cream"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-16 md:pb-14 lg:px-24">
          <Reveal>
            <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone/90">
              Gallery
            </p>
            <h1 className="font-serif font-light leading-[1.05] text-cream text-[clamp(2.2rem,5.5vw,4.6rem)]">
              The complete <em>collection.</em>
            </h1>
          </Reveal>
        </div>
      </div>

      {/* Sticky sub-bar: count + toggle, stays reachable through a long scroll */}
      <div className="sticky top-[104px] z-30 border-b border-ink/10 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-6 py-4 md:px-16 lg:px-24">
          <p className="text-sm text-stone-text">
            <span className="font-serif text-lg text-ink">{items.length}</span>{" "}
            photographs &middot; completed {category.toLowerCase()} installations
          </p>
          <div className="flex shrink-0 gap-0.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => selectCategory(c)}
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
      </div>

      {/* Grid — a column masonry so every tile shows its photo's full, uncropped
      frame at the photo's own aspect ratio, instead of a forced square crop
      (which left black letterboxing around non-square shots). */}
      <div className="mx-auto max-w-[1600px] px-6 pb-12 pt-10 md:px-16 lg:px-24">
        {items.length === 0 && (
          <p className="py-16 text-center text-sm text-stone-text">
            No {category.toLowerCase()} photos yet — check back soon.
          </p>
        )}

        <div className="columns-2 gap-1.5 sm:columns-3 md:gap-2">
          {visibleItems.map((item, i) => (
            <Reveal
              key={item.src}
              delay={(i % PAGE_SIZE) * 0.035}
              className="mb-1.5 break-inside-avoid md:mb-2"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(i)}
                aria-label={`View ${item.caption}`}
                data-cursor="view"
                className="group relative block w-full overflow-hidden rounded-sm text-left shadow-[0_2px_14px_rgba(30,14,6,0.08)] transition-shadow duration-300 hover:shadow-[0_12px_32px_rgba(30,14,6,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 33vw, 50vw"
                  className="block h-auto w-full transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <span className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/20 opacity-0 backdrop-blur-sm transition-all duration-400 group-hover:opacity-100">
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M1 5V1h4M13 5V1H9M1 9v4h4M13 9v4H9"
                      stroke="#fff"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <div className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-2 p-3.5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 md:p-4">
                  <p className="mb-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/55">
                    {item.tag}
                  </p>
                  <p className="font-serif text-[14px] leading-tight text-white">
                    {item.caption}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {visibleCount < items.length && (
          <div className="mt-10 flex flex-col items-center gap-3">
            <p className="text-xs text-stone-text">
              Showing {visibleItems.length} of {items.length}
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((v) => Math.min(v + PAGE_SIZE, items.length))}
              data-cursor="open"
              className="rounded-full border border-ink/25 px-8 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream"
            >
              Load More Photos
            </button>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <section className="border-t border-ink/10 bg-beige/40 py-20 text-center md:py-28">
        <div className="mx-auto max-w-screen-md px-6">
          <Reveal>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              Your project, next
            </p>
            <h2 className="mb-8 font-serif font-light leading-[1.1] text-ink text-[clamp(1.7rem,3.5vw,2.8rem)]">
              Get an instant estimate for <em>your space.</em>
            </h2>
            <Link
              href="/calculator"
              data-cursor="open"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-opacity hover:opacity-90"
            >
              Try the Price Calculator →
            </Link>
          </Reveal>
        </div>
      </section>

      <MediaLightbox
        items={items}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}
