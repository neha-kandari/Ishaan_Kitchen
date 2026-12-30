"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";

const REVIEWS = [
  {
    quote:
      "The team understood our brief better than we did. Our kitchen is now the soul of our home.",
    name: "Ananya & Vikram Mehra",
    city: "New Delhi",
    project: "Warm Minimal — 2025",
    avatar: "AM",
  },
  {
    quote:
      "Impeccable craftsmanship. Every detail — from the drawer mechanism to the marble selection — is faultless.",
    name: "Siddharth Bose",
    city: "Kolkata",
    project: "Monolith — 2024",
    avatar: "SB",
  },
  {
    quote:
      "We were nervous about a 20-week timeline. They delivered in 18 — and the result exceeded every expectation.",
    name: "Meera & Rahul Joshi",
    city: "Pune",
    project: "Contemporary — 2025",
    avatar: "MJ",
  },
  {
    quote:
      "What sets Ishaan Kitchen apart is their complete honesty about materials and time. No surprises, only delight.",
    name: "Pooja Nair",
    city: "Bangalore",
    project: "Signature — 2024",
    avatar: "PN",
  },
  {
    quote:
      "Three months in and every single cabinet still opens perfectly. That says everything about their build quality.",
    name: "Arjun Kapoor",
    city: "Mumbai",
    project: "Contemporary — 2025",
    avatar: "AK",
  },
  {
    quote:
      "They didn't just design a kitchen — they redesigned how our family uses the space. Remarkable outcome.",
    name: "Deepa & Sriram Iyer",
    city: "Chennai",
    project: "Warm Minimal — 2024",
    avatar: "DI",
  },
];

function Stars({ size = 11 }: { size?: number }) {
  return (
    <div className="flex gap-[3px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 14 14" fill="#272624">
          <path d="M7 0l1.8 5.4H14L9.6 8.7l1.7 5.3L7 10.7l-4.3 3.3 1.7-5.3L0 5.4h5.2z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({
  review,
  featured,
}: {
  review: (typeof REVIEWS)[number];
  featured: boolean;
}) {
  if (featured) {
    return (
      <div className="relative flex h-full w-[220px] shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-ink px-5 py-6 sm:w-[300px] sm:px-8 sm:py-9 md:w-[340px]">
        <span className="pointer-events-none absolute right-5 top-1 select-none font-serif text-[70px] leading-none text-cream/[0.06] sm:right-6 sm:top-2 sm:text-[110px]">
          &rdquo;
        </span>
        <div>
          <div className="mb-3.5 sm:mb-5">
            <Stars size={11} />
          </div>
          <blockquote className="font-serif text-[14px] italic leading-snug text-cream sm:text-xl">
            &ldquo;{review.quote}&rdquo;
          </blockquote>
        </div>
        <div className="mt-5 flex items-center gap-2.5 sm:mt-7 sm:gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream sm:h-9 sm:w-9">
            <span className="text-[9px] font-normal tracking-[0.04em] text-ink sm:text-[10px]">
              {review.avatar}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-medium text-cream sm:text-[12.5px]">{review.name}</p>
            <p className="text-[8.5px] tracking-[0.1em] text-cream/50 sm:text-[9.5px]">
              {review.project} · {review.city}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-[220px] shrink-0 flex-col justify-between rounded-xl border border-stone/50 bg-beige/40 px-5 py-6 transition-colors duration-300 hover:border-ink/25 sm:w-[300px] sm:px-7 sm:py-8 md:w-[340px]">
      <div>
        <div className="mb-3.5 sm:mb-5">
          <Stars size={11} />
        </div>
        <blockquote className="font-serif text-[13.5px] italic leading-relaxed text-ink sm:text-[16px]">
          &ldquo;{review.quote}&rdquo;
        </blockquote>
      </div>
      <div className="mt-5 flex items-center gap-2.5 sm:mt-7 sm:gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink sm:h-9 sm:w-9">
          <span className="text-[9px] font-normal tracking-[0.04em] text-cream sm:text-[10px]">
            {review.avatar}
          </span>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink sm:text-[12.5px]">{review.name}</p>
          <p className="text-[8.5px] tracking-[0.1em] text-stone-text sm:text-[9.5px]">
            {review.project} · {review.city}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const [paused, setPaused] = useState(false);
  const tiles = [...REVIEWS, ...REVIEWS];
  const duration = REVIEWS.length * 6;

  return (
    <section className="border-t border-stone bg-cream py-16 md:py-24">
      <style>{`
        @keyframes reviewsScrollX { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>

      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
          <Reveal>
            <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              08 — Client Reviews
            </p>
            <h2 className="font-serif font-light leading-[1.02] text-ink text-[clamp(1.9rem,4vw,3.4rem)]">
              Heard from <em>our clients.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="text-right">
              <p className="font-serif text-4xl leading-none text-ink">5.0</p>
              <div className="my-2 flex justify-end">
                <Stars size={13} />
              </div>
              <p className="text-[11px] uppercase tracking-[0.15em] text-stone-text">
                Based on 180+ kitchens
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Continuous horizontal marquee — full-bleed so cards can fade out
      past the edge of the viewport rather than the content container.
      Duplicated once for a seamless -50% loop; alternating pause on
      hover so a visitor can actually read a card. */}
      <div
        className="overflow-hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
          maskImage:
            "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex w-max gap-5 px-6 md:gap-6 md:px-16 lg:px-24"
          style={{
            animation: `reviewsScrollX ${duration}s linear infinite`,
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {tiles.map((r, i) => (
            <ReviewCard key={`${r.name}-${i}`} review={r} featured={i % REVIEWS.length === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
