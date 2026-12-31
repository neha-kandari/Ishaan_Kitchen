"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import { cld } from "@/lib/cloudinary";

const videoSrc = cld("/max-storage.mp4");

const STATS = [
  { n: "62%", label: "More Storage" },
  { n: "600mm", label: "Max Unit Depth" },
  { n: "Full-Height", label: "To Ceiling" },
];

export default function MaxStorageSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  // Stops playback (and so its audio) the moment this section leaves the
  // viewport in either direction, and resumes it on the way back in —
  // also saves decode/CPU cost from a video running unseen off-screen.
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="border-b border-ink/10 bg-beige py-20 md:py-28">
      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <Reveal>
              <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
                03 — Maximum Storage
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mb-6 font-serif font-light leading-[1.08] text-ink text-[clamp(2.1rem,4.5vw,3.6rem)]">
                Built to hold <em>everything you own.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mb-10 max-w-[480px] text-sm leading-relaxed text-stone-text">
                Every Ishaan Kitchen and wardrobe is engineered with
                extra-depth units and full-height profiles — so every corner,
                every wall and every centimetre is put to work.
              </p>
            </Reveal>

            <div className="flex flex-wrap gap-8">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={0.2 + i * 0.06}>
                  <p className="font-serif text-2xl leading-none text-ink md:text-3xl">
                    {s.n}
                  </p>
                  <p className="mt-2 text-[9px] font-medium uppercase leading-tight tracking-[0.15em] text-stone-text">
                    {s.label}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.1} className="relative">
            <div
              className="relative overflow-hidden rounded-sm bg-[#111]"
              style={{ aspectRatio: "16 / 9" }}
            >
              <video
                ref={videoRef}
                src={videoSrc}
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}
