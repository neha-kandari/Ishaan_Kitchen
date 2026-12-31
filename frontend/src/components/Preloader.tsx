"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

const SESSION_KEY = "ik-preloader-shown";

/** A one-time, fixed-length (~6s) branded intro shown on the very first
 * load of a session — not replayed on client-side route changes (checked
 * via sessionStorage), and not gated on real asset/network loading (an
 * earlier version waited for `window.load`, which on a heavy page could
 * drag the intro out unpredictably past its own animation). Locks scroll
 * while active, same technique Hero.tsx uses for its own scroll-gated
 * sequence. */
export default function Preloader() {
  const [mounted, setMounted] = useState(true);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const markGroupRef = useRef<HTMLDivElement | null>(null);
  const iconWrapRef = useRef<HTMLDivElement | null>(null);
  const markTextRef = useRef<HTMLDivElement | null>(null);
  const shimmerRef = useRef<HTMLDivElement | null>(null);
  const barTrackRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) {
      setMounted(false);
      return;
    }

    lockScroll();
    let settled = false;

    gsap.set(textRef.current, { autoAlpha: 0, y: 14 });
    gsap.set(iconWrapRef.current, { autoAlpha: 0, scale: 0.9, clipPath: "inset(0% 100% 0% 0%)" });
    gsap.set(markTextRef.current, { autoAlpha: 0, y: 6 });
    gsap.set(barTrackRef.current, { autoAlpha: 0 });
    gsap.set(barFillRef.current, { width: "0%" });
    gsap.set(shimmerRef.current, { xPercent: -160, autoAlpha: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        settled = true;
        unlockScroll();
        sessionStorage.setItem(SESSION_KEY, "1");
        setMounted(false);
      },
    });

    tl.to(barTrackRef.current, { autoAlpha: 1, duration: 0.3 }, 0)
      .to(barFillRef.current, { width: "100%", duration: 5.0, ease: "none" }, 0)
      // Phase 1 — the wordmark announces the name first.
      .to(textRef.current, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" }, 0.1)
      .to(textRef.current, { autoAlpha: 0, y: -14, scale: 0.95, duration: 0.4, ease: "power2.in" }, 1.3)
      // Phase 2 — it resolves into the mark itself.
      .to(
        iconWrapRef.current,
        { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.0, ease: "power3.out" },
        1.55
      )
      // The wordmark settles in underneath, width-matched to the mark.
      .to(markTextRef.current, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 2.6)
      // A single glossy sweep across the mark while it holds — the "more
      // animated" ask; a static reveal alone read as flat.
      .to(shimmerRef.current, { autoAlpha: 1, duration: 0.01 }, 2.9)
      .to(shimmerRef.current, { xPercent: 160, duration: 1.0, ease: "power2.inOut" }, 2.9)
      .to(shimmerRef.current, { autoAlpha: 0, duration: 0.2 }, 3.9)
      // Exit — mark/bar dismiss, then the curtain itself lifts away.
      .to([markGroupRef.current, barTrackRef.current], {
        autoAlpha: 0,
        scale: 1.04,
        duration: 0.35,
        ease: "power2.in",
      }, 4.75)
      .to(curtainRef.current, { yPercent: -100, duration: 1.0, ease: "power3.inOut" }, 4.95);

    return () => {
      tl.kill();
      if (!settled) {
        settled = true;
        unlockScroll();
      }
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden
      className="fixed inset-0 z-[200] flex items-center justify-center bg-cream"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-24 w-[min(80vw,420px)] items-center justify-center sm:h-32">
          <div ref={textRef} className="absolute" style={{ opacity: 0 }}>
            <span className="whitespace-nowrap font-serif text-4xl font-light italic text-ink sm:text-6xl">
              Ishaan Kitchen
            </span>
          </div>

          <div ref={markGroupRef} className="absolute flex flex-col items-center">
            <div ref={iconWrapRef} className="relative overflow-hidden" style={{ opacity: 0 }}>
              <Image
                src="/icon.png"
                alt="Ishaan Kitchen"
                width={256}
                height={256}
                priority
                className="h-20 w-20 object-contain sm:h-28 sm:w-28"
              />
              <div
                ref={shimmerRef}
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.75) 50%, transparent 65%)",
                  mixBlendMode: "overlay",
                }}
              />
            </div>
            <div
              ref={markTextRef}
              style={{ opacity: 0 }}
              className="mt-2.5 flex w-20 items-center justify-between whitespace-nowrap font-sans text-[9px] font-medium uppercase text-ink sm:w-28 sm:text-[11px]"
            >
              <span>Ishaan</span>
              <span>Kitchen</span>
            </div>
          </div>
        </div>

        <div
          ref={barTrackRef}
          className="mt-7 h-[2px] w-32 overflow-hidden rounded-full bg-ink/10 sm:w-40"
        >
          <div ref={barFillRef} className="h-full w-0 rounded-full bg-ink/70" />
        </div>
      </div>
    </div>
  );
}
