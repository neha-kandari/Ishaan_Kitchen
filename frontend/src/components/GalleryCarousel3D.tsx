"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { GalleryItem } from "@/lib/galleryData";
import MediaLightbox from "@/components/MediaLightbox";

interface GalleryCarousel3DProps {
  items: GalleryItem[];
}

/** Shortest signed distance from `index` to `center` on a circular track. */
function wrappedOffset(index: number, center: number, length: number) {
  let d = index - center;
  if (d > length / 2) d -= length;
  if (d < -length / 2) d += length;
  return d;
}

const SWIPE_THRESHOLD_PX = 40;

const AUTO_SLIDE_MS = 4500;

export default function GalleryCarousel3D({ items }: GalleryCarousel3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [center, setCenter] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const len = items.length;

  const goTo = useCallback((i: number) => setCenter(((i % len) + len) % len), [len]);
  const prev = useCallback(() => goTo(center - 1), [center, goTo]);
  const next = useCallback(() => goTo(center + 1), [center, goTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx !== null) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, lightboxIdx]);

  // Only runs the auto-advance timer while the carousel is actually on
  // screen — hover-pause alone doesn't help on touch devices (no hover
  // event ever fires there), so without this check the interval kept
  // re-rendering every 4.5s indefinitely even scrolled far out of view.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-advance — paused while the lightbox is open, the slide is being
  // hovered/dragged, or the carousel is off-screen. Resets on every center
  // change (manual or automatic) so the cadence always reads as "N seconds
  // since the last move."
  useEffect(() => {
    if (lightboxIdx !== null || paused || !inView || len <= 1) return;
    const id = setInterval(() => {
      setCenter((c) => (c + 1) % len);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(id);
  }, [center, len, lightboxIdx, paused, inView]);

  // Swipe-to-navigate — the only way to move between slides on a touch
  // screen without hunting for the small, partly off-screen side cards.
  const dragStartX = useRef<number | null>(null);
  const dragDelta = useRef(0);
  const didDragRef = useRef(false);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDelta.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    dragDelta.current = e.clientX - dragStartX.current;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    // A real swipe shouldn't also fire the card's onClick underneath it —
    // the subsequent click event is suppressed once, here.
    didDragRef.current = Math.abs(dragDelta.current) > 8;
    if (dragDelta.current > SWIPE_THRESHOLD_PX) prev();
    else if (dragDelta.current < -SWIPE_THRESHOLD_PX) next();
    dragStartX.current = null;
    dragDelta.current = 0;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };
  // Clicking a side slide steps one position toward it — identical to
  // pressing the prev/next arrow — rather than jumping straight to that
  // slide, so the motion always reads the same regardless of what's clicked.
  const onSlideClick = (offset: number) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (offset === 0) setLightboxIdx(center);
    else if (offset < 0) prev();
    else next();
  };

  return (
    <div>
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative mx-auto h-[max(26vw,180px)] max-h-[405px] w-full touch-pan-y select-none overflow-hidden"
        style={{ perspective: "1400px" }}
      >
        {items.map((item, i) => {
          const o = wrappedOffset(i, center, len);
          const abs = Math.abs(o);
          const visible = abs <= 2;
          const scale = Math.max(1 - abs * 0.16, 0.5);
          const translateX = o * 56;
          const rotateY = Math.max(Math.min(-o * 32, 90), -90);

          return (
            <button
              key={item.src}
              type="button"
              aria-label={o === 0 ? `Open ${item.caption}` : `Show ${item.caption}`}
              data-cursor={o === 0 ? "view" : "open"}
              onClick={() => onSlideClick(o)}
              className="absolute left-1/2 top-1/2 aspect-[4/3] w-[34vw] max-w-[540px] min-w-[200px] overflow-hidden rounded-sm shadow-[0_20px_50px_rgba(30,14,6,0.25)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: `translate(-50%, -50%) translateX(${translateX}%) rotateY(${rotateY}deg) scale(${scale})`,
                zIndex: 20 - abs,
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? "auto" : "none",
              }}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="29vw"
                className="object-cover"
                priority={o === 0}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-ink/35 transition-opacity duration-500"
                style={{ opacity: o === 0 ? 0 : 1 }}
              />
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-5 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous"
          data-cursor="open"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink/70 transition-colors hover:border-ink hover:text-ink"
        >
          <svg width="14" height="9" viewBox="0 0 16 10" fill="none">
            <path d="M16 5H2M6 1L2 5l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="flex gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Go to ${item.caption}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === center ? "w-5 bg-ink" : "w-1.5 bg-ink/25 hover:bg-ink/40"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next"
          data-cursor="open"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink/70 transition-colors hover:border-ink hover:text-ink"
        >
          <svg width="14" height="9" viewBox="0 0 16 10" fill="none">
            <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <MediaLightbox
        items={items}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(i) => {
          setLightboxIdx(i);
          setCenter(i);
        }}
      />
    </div>
  );
}
