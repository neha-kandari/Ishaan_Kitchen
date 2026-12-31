"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";
import type { GoogleReview } from "@/lib/googleReviewsData";

function toTitleCase(name: string): string {
  return name
    .toLowerCase()
    .split(" ")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function GoogleMark({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 15.6 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.4-1.9 14.1-5.1l-6.5-5.5C29.4 35.4 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.3 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.4l6.5 5.5C40.8 36.6 44 30.8 44 24c0-1.2-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function Stars({ size = 11, count = 5 }: { size?: number; count?: number }) {
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 14 14" fill="#272624">
          <path d="M7 0l1.8 5.4H14L9.6 8.7l1.7 5.3L7 10.7l-4.3 3.3 1.7-5.3L0 5.4h5.2z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ review, featured }: { review: GoogleReview; featured: boolean }) {
  const name = toTitleCase(review.authorName);

  if (featured) {
    return (
      <div className="relative flex h-full w-[220px] shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-ink px-5 py-6 sm:w-[300px] sm:px-8 sm:py-9 md:w-[340px]">
        <span className="pointer-events-none absolute right-5 top-1 select-none font-serif text-[70px] leading-none text-cream/[0.06] sm:right-6 sm:top-2 sm:text-[110px]">
          &rdquo;
        </span>
        <div>
          <div className="mb-3.5 sm:mb-5">
            <Stars size={11} count={review.rating} />
          </div>
          <blockquote className="line-clamp-6 font-serif text-[14px] italic leading-snug text-cream sm:text-xl">
            &ldquo;{review.text}&rdquo;
          </blockquote>
        </div>
        <div className="mt-5 flex items-center gap-2.5 sm:mt-7 sm:gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream sm:h-9 sm:w-9">
            <span className="text-[9px] font-normal tracking-[0.04em] text-ink sm:text-[10px]">
              {initials(name)}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-medium text-cream sm:text-[12.5px]">{name}</p>
            <p className="flex items-center gap-1 text-[8.5px] tracking-[0.1em] text-cream/50 sm:text-[9.5px]">
              <GoogleMark size={10} /> Google review &middot; {review.relativeTime}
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
          <Stars size={11} count={review.rating} />
        </div>
        <blockquote className="line-clamp-6 font-serif text-[13.5px] italic leading-relaxed text-ink sm:text-[16px]">
          &ldquo;{review.text}&rdquo;
        </blockquote>
      </div>
      <div className="mt-5 flex items-center gap-2.5 sm:mt-7 sm:gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink sm:h-9 sm:w-9">
          <span className="text-[9px] font-normal tracking-[0.04em] text-cream sm:text-[10px]">
            {initials(name)}
          </span>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink sm:text-[12.5px]">{name}</p>
          <p className="flex items-center gap-1 text-[8.5px] tracking-[0.1em] text-stone-text sm:text-[9.5px]">
            <GoogleMark size={10} /> Google review &middot; {review.relativeTime}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const [paused, setPaused] = useState(false);
  const { rating, userRatingCount, placeUrl, reviews } = useGoogleReviews();
  const tiles = [...reviews, ...reviews];
  const duration = reviews.length * 6;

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
            <a
              href={placeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="block text-right transition-opacity hover:opacity-70"
            >
              <p className="font-serif text-4xl leading-none text-ink">{rating.toFixed(1)}</p>
              <div className="my-2 flex justify-end">
                <Stars size={13} />
              </div>
              <p className="flex items-center justify-end gap-1.5 text-[11px] uppercase tracking-[0.15em] text-stone-text">
                <GoogleMark size={12} /> {userRatingCount}+ Google reviews
              </p>
            </a>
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
            <ReviewCard
              key={`${r.authorName}-${i}`}
              review={r}
              featured={i % reviews.length === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
