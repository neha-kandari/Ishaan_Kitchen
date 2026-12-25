"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cld } from "@/lib/cloudinary";

const TRANSFORMATIONS = [
  {
    label: "Kitchen",
    before: cld("/transformations/kitchen-before.jpg"),
    beforeAlt: "Dated kitchen before renovation",
    after: cld("/transformations/kitchen-after.jpg"),
    afterAlt: "Modern Ishaan Kitchen after renovation",
  },
  {
    label: "Wardrobe",
    before: cld("/transformations/wardrobe-before-v2.png"),
    beforeAlt: "Dated wardrobe before renovation",
    after: cld("/transformations/wardrobe-after-v2.jpg"),
    afterAlt: "Modern Ishaan wardrobe after renovation",
  },
];

function BeforeAfterSlider({
  before,
  beforeAlt,
  after,
  afterAlt,
  label,
}: {
  before: string;
  beforeAlt: string;
  after: string;
  afterAlt: string;
  label: string;
}) {
  const [pos, setPos] = useState(50);
  const draggingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const playedRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(97, Math.max(3, p)));
  };

  // One-time demo sweep when the slider first scrolls into view, so the
  // drag interaction is obvious before the user has to discover it.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || playedRef.current) return;
        playedRef.current = true;
        const start = performance.now();
        const duration = 2200;
        let raf = 0;
        const tick = (t: number) => {
          const p = Math.min((t - start) / duration, 1);
          const wave = Math.sin(p * Math.PI * 2) * (1 - p);
          setPos(50 + wave * 26);
          if (p < 1) raf = requestAnimationFrame(tick);
          else setPos(50);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className="relative aspect-[4/3] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-sm bg-beige md:aspect-[16/9]"
    >
      {/* After — base layer, full image */}
      <Image src={after} alt={afterAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" draggable={false} />

      {/* Before — clipped to reveal only the left `pos`% */}
      <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt={beforeAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" draggable={false} />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-ink/60 px-4 py-1.5 text-[10px] font-normal uppercase tracking-[0.18em] text-cream backdrop-blur-sm">
        Before
      </span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-ink/60 px-4 py-1.5 text-[10px] font-normal uppercase tracking-[0.18em] text-cream backdrop-blur-sm">
        After
      </span>

      {/* Caption — title sits on the image itself, not above it */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent p-5 md:p-6">
        <p className="font-serif text-lg leading-tight text-cream md:text-xl">
          {label} Transformation
        </p>
        <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-cream/60">
          Drag to compare
        </p>
      </div>

      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0 w-[2px] bg-cream/90" style={{ left: `${pos}%` }}>
        <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream shadow-[0_4px_18px_rgba(30,14,6,0.35)]">
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <path d="M6 1L1 6l5 5M10 1l5 5-5 5" stroke="#1E0E06" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function TransformationSlider() {
  return (
    <section className="bg-ink py-10 md:py-14">
      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.3em] text-stone">
          Before &amp; After
        </p>
        <h2 className="mb-6 font-serif font-light leading-[1.08] text-cream text-[clamp(2.1rem,4.5vw,3.6rem)] md:mb-8">
          See the <em>transformation.</em>
        </h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {TRANSFORMATIONS.map((t) => (
            <BeforeAfterSlider
              key={t.label}
              before={t.before}
              beforeAlt={t.beforeAlt}
              after={t.after}
              afterAlt={t.afterAlt}
              label={t.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
