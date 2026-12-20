"use client";

import { useRef, useState } from "react";
import InViewReveal from "@/components/InViewReveal";

/** Minimal stroke-icon set, one per installation step — kept in the same
 * visual language (1.6 stroke, round caps, currentColor) so the set reads
 * as one family regardless of subject. */
function IconElectric() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
function IconPlumbing() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M12 3c3 4 6 7.2 6 10.5A6 6 0 0 1 6 13.5C6 10.2 9 7 12 3Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
function IconFlooring() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M3 9h18M3 15h18M9 3v18M15 3v18" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  );
}
function IconBox() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M4 7.5 12 4l8 3.5-8 3.5-8-3.5Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M4 7.5V16l8 3.5V11M20 7.5V16l-8 3.5" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
function IconCounter() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M3 9h18v2H3V9Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M5 11v7M19 11v7" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
function IconSink() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M4 11h16a1 1 0 0 1 1 1v1a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-1a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M12 7v4M9 5.5h6" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
function IconFlame() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M12 3c1 3-3 4-3 7.5a3 3 0 0 0 6 0c0-1.2-.6-2-1.2-2.8.9 2 .2 4-1.8 4-2.3 0-3-2-2-4.3C10.6 5.8 11.5 4.3 12 3Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={1.5} />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={1.5} />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={1.5} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={1.5} />
    </svg>
  );
}
function IconChimneyPipe() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M8 3v6M16 3v6M6 9h12l-2 4H8l-2-4Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M9 13v8h6v-8" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
function IconShelf() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M4 5h16M4 12h16" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M6 5v4M18 5v4M6 12v7M18 12v7" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
function IconChimney() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M7 21V9l5-5 5 5v12" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M7 15h10" stroke="currentColor" strokeWidth={1.6} />
    </svg>
  );
}
function IconShutter() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="4" y="3.5" width="16" height="17" rx="1.2" stroke="currentColor" strokeWidth={1.6} />
      <path d="M12 3.5v17" stroke="currentColor" strokeWidth={1.6} />
      <path d="M10 11.2h.01M14 11.2h.01" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

const steps = [
  { title: "Electric", desc: "First-fix wiring, routed before any boxes go in.", Icon: IconElectric },
  { title: "Plumbing", desc: "Supply and drain lines laid ahead of the carcass.", Icon: IconPlumbing },
  { title: "Flooring", desc: "The base surface finished before cabinets land.", Icon: IconFlooring },
  { title: "Bottom Box Fixation", desc: "Carcasses levelled and fixed to the wall.", Icon: IconBox },
  {
    title: "Countertop Installation",
    desc: "Standard 630 mm depth — moulded, edge-rounded and polished.",
    Icon: IconCounter,
  },
  {
    title: "Sink Cutting",
    desc: "Cut to the sink box size, with double moulding and polish.",
    Icon: IconSink,
  },
  {
    title: "Hob Cutting",
    desc: "Sized to the drawing — 600 mm or 900 mm — where specified.",
    Icon: IconFlame,
  },
  {
    title: "Visible Tile Installation",
    desc: "Commercial tiles to 835 mm; visible tiles sit at 600 mm.",
    Icon: IconGrid,
  },
  {
    title: "Chimney Pipe Core-Cutting",
    desc: "A precise 6″×6″ core cut, done before hardware and shutters.",
    Icon: IconChimneyPipe,
  },
  {
    title: "Top Box & Loft Box Installation",
    desc: "Upper storage fixed once the lower run is set.",
    Icon: IconShelf,
  },
  {
    title: "Chimney Installation",
    desc: "Sized 60 or 90 cm, tiled behind it first — before the shutters.",
    Icon: IconChimney,
  },
  {
    title: "Hardware & Shutter Installation",
    desc: "The final fix — every shutter and handle hung true.",
    Icon: IconShutter,
  },
];

// Cycled marker colors, all from the site's existing palette — paired with
// a text color that stays legible against each.
const MARKER_STYLES = [
  "bg-ink text-cream",
  "bg-accent text-cream",
  "bg-stone-text text-cream",
  "bg-stone text-ink",
];

const videoSrc = "/kitchen-wardrobe-setup.mp4";

export default function ProcessSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <section className="bg-cream py-10 md:py-14">
      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <InViewReveal className="mb-8 max-w-xl md:mb-10">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
            07 — The Process
          </p>
          <h2 className="font-serif font-light leading-[1.04] tracking-tight text-ink text-[clamp(1.9rem,3.6vw,3rem)]">
            How we <em>build it.</em>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-text">
            Twelve steps, run in the same order on every kitchen — nothing skipped, nothing out of sequence.
          </p>
        </InViewReveal>

        {/* All twelve steps sit here at once, no scrolling required — split into
        two six-step columns flanking the video, which sits centered between them. */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_1.15fr_1fr] md:items-center md:gap-6 lg:gap-10">
          <div className="order-2 grid grid-cols-2 gap-x-5 gap-y-5 md:order-1">
            {steps.slice(0, 6).map(({ title, desc }, i) => (
              <div key={title} className="flex flex-col items-start">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[11px] ${MARKER_STYLES[i % MARKER_STYLES.length]}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1.5 text-[11px] uppercase tracking-[0.08em] text-ink">{title}</h3>
                <p className="mt-0.5 text-[11.5px] leading-snug text-stone-text">{desc}</p>
              </div>
            ))}
          </div>

          <div className="order-1 md:order-2">
            <div className="relative overflow-hidden rounded-sm bg-[#111]" style={{ aspectRatio: "4 / 3" }}>
              <video
                ref={videoRef}
                src={videoSrc}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
              <button
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                data-cursor="open"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-cream/40 bg-ink/40 backdrop-blur-sm"
              >
                {muted ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#FAF5F0"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#FAF5F0"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="order-3 grid grid-cols-2 gap-x-5 gap-y-5">
            {steps.slice(6, 12).map(({ title, desc }, i) => (
              <div key={title} className="flex flex-col items-start">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[11px] ${MARKER_STYLES[(i + 6) % MARKER_STYLES.length]}`}
                >
                  {String(i + 7).padStart(2, "0")}
                </span>
                <h3 className="mt-1.5 text-[11px] uppercase tracking-[0.08em] text-ink">{title}</h3>
                <p className="mt-0.5 text-[11.5px] leading-snug text-stone-text">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
