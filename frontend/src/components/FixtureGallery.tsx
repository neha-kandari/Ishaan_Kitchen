"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import InViewReveal from "@/components/InViewReveal";

export interface FixtureCategory {
  slug: string;
  label: string;
  blurb: string;
  images: { src: string; alt: string }[];
}

interface FixtureGalleryProps {
  kitchen: FixtureCategory[];
  wardrobe: FixtureCategory[];
}

type Mode = "kitchen" | "wardrobe";

export default function FixtureGallery({ kitchen, wardrobe }: FixtureGalleryProps) {
  const [mode, setMode] = useState<Mode>("kitchen");
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const categories = mode === "kitchen" ? kitchen : wardrobe;

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox]);

  return (
    <>
      {/* Kitchen / Wardrobe toggle */}
      <div className="mx-auto max-w-screen-xl px-8 md:px-16">
        <InViewReveal>
          <div className="mb-4 inline-flex rounded-full border border-border p-1">
            {(["kitchen", "wardrobe"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-6 py-2.5 text-label transition-colors duration-300 ${
                  mode === m
                    ? "bg-ink text-bg-warm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {m === "kitchen" ? "Kitchen Fixtures" : "Wardrobe Fixtures"}
              </button>
            ))}
          </div>
        </InViewReveal>
      </div>

      {categories.map((cat, gi) => (
        <section
          key={`${mode}-${cat.slug}`}
          className={`${gi % 2 === 0 ? "bg-bg" : "bg-bg-warm"} py-16 md:py-20`}
        >
          <div className="mx-auto max-w-screen-xl px-8 md:px-16">
            <InViewReveal>
              <div className="mb-10 flex items-end justify-between gap-8 border-b border-border pb-6">
                <h2 className="text-display text-[clamp(1.5rem,2.6vw,2.2rem)] text-ink">
                  {cat.label}
                </h2>
                <p className="hidden max-w-[360px] text-right text-body text-sm text-ink-muted md:block">
                  {cat.blurb}
                </p>
              </div>
            </InViewReveal>
            <p className="mb-8 text-body text-sm text-ink-muted md:hidden">
              {cat.blurb}
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {cat.images.map((img, i) => (
                <InViewReveal key={img.src} delay={i * 60}>
                  <button
                    type="button"
                    onClick={() => setLightbox(img)}
                    className="img-zoom group relative block aspect-square w-full cursor-pointer overflow-hidden rounded-sm border border-border/60 bg-bg-warm"
                    data-cursor="view"
                    aria-label={`View larger image: ${img.alt}`}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                      className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                </InViewReveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/90 p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close"
            className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-bg-warm/40 text-bg-warm transition-colors hover:bg-bg-warm/10"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          <div
            className="relative h-[70vh] w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightbox.src}
              alt={lightbox.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
