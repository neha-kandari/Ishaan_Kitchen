"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const WORDS: { text: string; muted?: boolean }[] = [
  { text: "Ishaan" },
  { text: "Kitchen" },
  { text: "—" },
  { text: "the" },
  { text: "most" },
  { text: "advanced" },
  { text: "kitchen," },
  { text: "engineered" },
  { text: "with" },
  { text: "precision" },
  { text: "stone," },
  { text: "and" },
  { text: "the", muted: true },
  { text: "most", muted: true },
  { text: "stunning.", muted: true },
];

export default function AdvancedStatement() {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll(".word"),
        { autoAlpha: 0, y: 32 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.025,
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <section className="bg-cream px-5 py-12 md:px-14 md:py-16">
      <div className="mx-auto max-w-[1280px]">
        <h2
          ref={containerRef}
          className="flex flex-wrap gap-x-[0.3em] gap-y-1 font-serif text-[21px] font-normal leading-[1.32] md:text-[clamp(2rem,4.6vw,3.6rem)] md:leading-[1.25]"
        >
          {WORDS.map((w, i) => (
            <span
              key={i}
              className="word inline-block"
              style={{ color: w.muted ? "rgba(30,14,6,0.4)" : "#1E0E06" }}
            >
              {w.text}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
