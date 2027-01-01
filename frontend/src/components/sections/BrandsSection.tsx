"use client";

import { useState } from "react";
import { cld } from "@/lib/cloudinary";
import Reveal from "@/components/Reveal";

// Isolated transparent/flat marks, shown bare on the section's cream
// background rather than in a boxed tile.
const BRANDS = [
  { name: "Blum", src: cld("/brand-logos/blum.png") },
  { name: "Hettich", src: cld("/brand-logos/Hettich.png") },
  { name: "Centuryply", src: cld("/brand-logos/centuryply.png") },
  { name: "Merino Laminates", src: cld("/brand-logos/merino-laminates.png") },
  { name: "Skydecor", src: cld("/brand-logos/skydecor.png") },
  { name: "Greenply", src: cld("/brand-logos/GreenPly.png") },
  { name: "Tesa", src: cld("/brand-logos/Tessa.png") },
  { name: "Ebco", src: cld("/brand-logos/ebco.jpg") },
  { name: "Greenlam", src: cld("/brand-logos/greenlam.jpg") },
  { name: "Inox", src: cld("/brand-logos/inox.jpg") },
  { name: "Meraki", src: cld("/brand-logos/meraki.png") },
];

export default function BrandsSection() {
  const [paused, setPaused] = useState(false);
  // If a mark ever fails to load (slow network, CDN hiccup, etc.), drop it
  // from the rotation instead of leaving an empty tile in the carousel.
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const brands = BRANDS.filter((b) => !failed.has(b.name));
  const tiles = [...brands, ...brands];
  const duration = Math.max(brands.length, 1) * 3;

  return (
    <section className="border-t border-stone bg-cream py-14 md:py-20">
      <style>{`
        @keyframes brandsScrollX { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>

      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <Reveal>
          <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
            Trusted Materials &amp; Hardware
          </p>
          <h2 className="font-serif font-light leading-[1.08] text-ink text-[clamp(1.9rem,4vw,3rem)]">
            Brands we <em>build with.</em>
          </h2>
        </Reveal>
      </div>

      {/* Continuous horizontal marquee, full-bleed so tiles can fade out past
      the edge of the viewport rather than the content container — same
      pattern as the reviews marquee. Duplicated once for a seamless -50%
      loop; pauses on hover so a visitor can actually read a mark. Logos
      render in their own full color, each in a clean bordered tile, so a
      long, uneven set of marks still reads as one consistent row instead
      of a cluttered grid. */}
      <div
        className="mt-10 overflow-hidden md:mt-14"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
          maskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex w-max items-center gap-4 px-6 md:gap-5 md:px-16 lg:px-24"
          style={{
            animation: `brandsScrollX ${duration}s linear infinite`,
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {tiles.map((b, i) => (
            <div
              key={`${b.name}-${i}`}
              className="flex h-16 w-[150px] shrink-0 items-center justify-center rounded-xl border border-stone/40 bg-white/60 px-5 transition-colors duration-300 hover:border-ink/20 hover:bg-white sm:h-20 sm:w-[170px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.src}
                alt={b.name}
                loading="eager"
                onError={() =>
                  setFailed((prev) => new Set(prev).add(b.name))
                }
                className="h-8 w-auto max-w-full object-contain sm:h-10"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
