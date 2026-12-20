"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import type { GalleryItem } from "@/lib/galleryData";

interface MediaLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function MediaLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: MediaLightboxProps) {
  const showPrev = useCallback(
    () => activeIndex !== null && onNavigate((activeIndex - 1 + items.length) % items.length),
    [activeIndex, items.length, onNavigate]
  );
  const showNext = useCallback(
    () => activeIndex !== null && onNavigate((activeIndex + 1) % items.length),
    [activeIndex, items.length, onNavigate]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, onClose, showPrev, showNext]);

  const active = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={active === null}
      className="fixed inset-0 z-[300] flex items-center justify-center bg-charcoal/97 backdrop-blur-md transition-opacity duration-300"
      style={{
        opacity: active ? 1 : 0,
        pointerEvents: active ? "auto" : "none",
      }}
      onClick={onClose}
    >
      {active && (
        <>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            data-cursor="open"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white/50 hover:text-white md:right-9 md:top-9"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M1 1l14 14M15 1L1 15" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            aria-label="Previous image"
            data-cursor="open"
            className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white/50 hover:text-white md:left-9"
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
              <path d="M16 5H2M6 1L2 5l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            aria-label="Next image"
            data-cursor="open"
            className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white/50 hover:text-white md:right-9"
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
              <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div
            key={active.src}
            onClick={(e) => e.stopPropagation()}
            className="mx-6 flex w-full max-w-[1000px] flex-col items-center"
            style={{ animation: "lightboxIn 0.4s cubic-bezier(0.16,1,0.3,1)" }}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-[16/10]">
              <Image src={active.src} alt={active.alt} fill sizes="90vw" className="object-contain" priority />
            </div>
            <div className="mt-5 flex w-full items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                  {active.tag}
                </p>
                <p className="font-serif text-lg text-white">{active.caption}</p>
              </div>
              <p className="shrink-0 text-[10px] tracking-[0.14em] text-white/40">
                {String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes lightboxIn {
          from { opacity: 0; transform: scale(0.97); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
