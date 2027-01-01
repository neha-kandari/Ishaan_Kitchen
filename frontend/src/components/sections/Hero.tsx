"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap, Observer } from "@/lib/gsap";
import { cld, cldMobileVideo, cldVideoPoster } from "@/lib/cloudinary";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

// Clips chained end-to-end for the scroll-scrubbed walkthrough. The hard
// swap between them at each "ended" event reads as one continuous film,
// not several stitched files, as long as each clip's end-frame lines up
// with the next clip's start-frame. Scroll gates which chunk plays next on
// both phones and desktop, and the sequence stops for good once the last
// clip finishes. One shared set of <video> elements covers every
// breakpoint — only the overlay copy (intro/end/skip) is duplicated so its
// type can be sized differently per breakpoint.
const CLIP_PATHS = ["/videos/v1.mp4", "/videos/v2.mp4", "/videos/v3.mp4", "/videos/v4.mp4", "/videos/v5.mp4"];
const CLIP_SOURCES = CLIP_PATHS.map(cld);
// Phones get a 720p-capped re-encode of the same clips (~345KB vs ~1.27MB
// per chunk) — the dominant cost behind slow starts/stutter on mobile data
// was payload size, not anything in the playback logic.
const MOBILE_CLIP_SOURCES = CLIP_PATHS.map(cldMobileVideo);
// Shown on the first clip until it has buffered enough to paint its own
// first frame, so the section never reads as a blank/black box on a slow
// connection while the video itself is still loading.
const FIRST_CLIP_POSTER = cldVideoPoster(CLIP_PATHS[0]);

const DESKTOP_QUERY = "(min-width: 768px)";

export default function Hero() {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const desktopIntroRef = useRef<HTMLDivElement>(null);
  const desktopEndRef = useRef<HTMLDivElement>(null);
  const desktopSkipBtnRef = useRef<HTMLButtonElement>(null);
  const mobileIntroRef = useRef<HTMLDivElement>(null);
  const mobileEndRef = useRef<HTMLDivElement>(null);
  const mobileSkipBtnRef = useRef<HTMLButtonElement>(null);
  const skipToEndRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    if (videoRefs.current.some((v) => !v)) return;
    const clips = videoRefs.current as HTMLVideoElement[];
    const introEls = [desktopIntroRef.current, mobileIntroRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    );
    const endEls = [desktopEndRef.current, mobileEndRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    );
    const skipBtnEls = [desktopSkipBtnRef.current, mobileSkipBtnRef.current].filter(
      (el): el is HTMLButtonElement => el !== null
    );

    clips.forEach((clip) => {
      // React/Next SSR doesn't reliably apply the `muted` IDL property from
      // the JSX attribute alone (a known hydration gap for <video>) — and
      // browsers require the *property*, not just the attribute, to be
      // true before they'll allow unmuted-looking autoplay. Setting it
      // here explicitly is what actually makes autoplay work.
      clip.muted = true;
      clip.playsInline = true;
    });

    // Must run before any preload/.load() call below: on phones, swap each
    // clip's source to the 720p-capped encode so every subsequent fetch
    // pulls the small file instead of the 1080p one the server-rendered
    // markup points at by default.
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    if (!isDesktop) {
      clips.forEach((clip, i) => {
        clip.src = MOBILE_CLIP_SOURCES[i];
      });
    }

    // Requesting all five clips' full video data in one burst at mount is
    // what was silently breaking mobile playback — under real mobile
    // network conditions the first request would get starved/aborted by
    // the other four competing for bandwidth and never recover. Instead:
    // a cheap metadata-only pass up front (so clip durations are known
    // immediately for the chunk-progress math below), the first clip's
    // full bytes requested right away, and each next clip's full download
    // only kicked off once the one before it actually starts playing — so
    // phones never have more than ~2 full videos in flight at once.
    //
    // Both requestFullClip and the metadata pass below check the clip's
    // *current* preload value rather than a local "already requested" set —
    // a local set is re-created (and so forgets everything) across React's
    // dev-mode double-invocation of this effect, which was calling
    // `.load()` on the same clip twice in a row and corrupting its fetch.
    // Reading the state back off the DOM node itself survives that replay.
    //
    // Real playback, just faster — muted video has no audio pitch to worry
    // about, so this cuts wall-clock wait per chunk without any scrubbing.
    // `.load()` resets a clip's rate back to 1, so it has to be reapplied
    // every time a clip is (re)loaded here, not just once at mount.
    // Mobile GPUs/CPUs decode+render 1080p-derived H.264 with much less
    // headroom than desktop, so pushing playback 1.6x faster than realtime
    // is itself a source of dropped frames on phones — natural speed there
    // trades a few extra seconds of scroll time for actually smooth motion.
    const PLAYBACK_RATE = isDesktop ? 1.6 : 1;
    const requestFullClip = (i: number) => {
      const clip = clips[i];
      if (!clip || clip.preload === "auto") return;
      clip.preload = "auto";
      clip.load();
      clip.playbackRate = PLAYBACK_RATE;
    };
    clips.forEach((clip, i) => {
      // Clip 0 is escalated to a full load immediately below — loading it
      // as metadata-only first would mean calling `.load()` twice back to
      // back, which is what was corrupting its fetch and leaving it stuck
      // unplayable.
      if (i === 0 || clip.preload === "metadata" || clip.preload === "auto") return;
      clip.preload = "metadata";
      clip.load();
    });
    requestFullClip(0);
    const playHandlers = clips.map((_, i) => () => requestFullClip(i + 1));
    clips.forEach((clip, i) => clip.addEventListener("play", playHandlers[i]));

    gsap.set(endEls, { autoAlpha: 0 });
    gsap.set(clips.slice(1), { autoAlpha: 0 });
    clips.forEach((clip) => clip.pause());

    // ── Scroll-driven scrub across the five stitched clips. Desktop divides
    // the walkthrough into several chunks per the existing mouse-wheel feel;
    // phones collapse to a single chunk so one swipe plays the whole
    // sequence through to the end without further gestures. ──
    const SCROLL_STEPS = isDesktop ? 4 : 1;

    lockScroll();

    let started = false;
    let finished = false;
    let activeIndex = 0;
    let chunkActive = false;
    let chunkTarget = 0;
    let totalDuration = 0;
    let offsets = clips.map(() => 0);
    let ready = false;

    // Cumulative-seconds offset of each clip within the combined sequence,
    // known only once every clip has reported its real duration.
    const computeOffsets = () => {
      if (ready || !clips.every((c) => isFinite(c.duration) && c.duration > 0)) return;
      let sum = 0;
      offsets = clips.map((c) => {
        const offset = sum;
        sum += c.duration;
        return offset;
      });
      totalDuration = sum;
      ready = true;
    };
    clips.forEach((clip) => {
      if (clip.readyState >= 1) computeOffsets();
      else clip.addEventListener("loadedmetadata", computeOffsets, { once: true });
    });

    // Progress through the clip array, in seconds.
    const elapsed = () => offsets[activeIndex] + clips[activeIndex].currentTime;
    const grandTotal = () => totalDuration;

    const finishSequence = () => {
      if (finished) return;
      finished = true;
      gsap.to(endEls, { autoAlpha: 1, duration: 0.6, ease: "power2.out" });
      unlockScroll();
      observer.kill();
    };

    // Lets an impatient visitor bypass the scroll-driven scrub entirely:
    // jump straight to the last clip's final frame (the wardrobe), reveal
    // the end copy/CTA, and hand scroll back to the page so the rest of
    // the site is reachable immediately.
    let finalFrameHandler: (() => void) | null = null;
    const skipToEnd = () => {
      if (finished) return;
      const lastIndex = clips.length - 1;
      const lastClip = clips[lastIndex];

      clips.forEach((clip, i) => {
        clip.pause();
        gsap.set(clip, { autoAlpha: i === lastIndex ? 1 : 0 });
      });
      activeIndex = lastIndex;
      chunkActive = false;
      started = true;

      const showFinalFrame = () => {
        if (isFinite(lastClip.duration) && lastClip.duration > 0) {
          lastClip.currentTime = Math.max(0, lastClip.duration - 0.05);
        }
      };
      if (lastClip.readyState >= 1) {
        showFinalFrame();
      } else {
        finalFrameHandler = showFinalFrame;
        lastClip.addEventListener("loadedmetadata", showFinalFrame, { once: true });
      }

      gsap.set(introEls, { autoAlpha: 0 });
      if (skipBtnEls.length) {
        gsap.to(skipBtnEls, { autoAlpha: 0, duration: 0.3 });
      }
      finishSequence();
    };
    skipToEndRef.current = skipToEnd;

    // Advancing to the next clip only auto-plays it if the current chunk
    // hasn't reached its target yet — otherwise it sits paused on its
    // first frame until the next scroll gesture starts a new chunk. Once
    // the last clip (the wardrobe) finishes, the sequence ends there.
    const advance = (index: number) => () => {
      const next = index + 1;
      if (next >= clips.length) {
        chunkActive = false;
        finishSequence();
        return;
      }
      gsap.set(clips[index], { autoAlpha: 0 });
      gsap.set(clips[next], { autoAlpha: 1 });
      activeIndex = next;
      clips[next].currentTime = 0;
      if (chunkActive) clips[next].play().catch(() => {});
    };

    const endedHandlers = clips.map((_, i) => advance(i));
    clips.forEach((clip, i) => clip.addEventListener("ended", endedHandlers[i]));

    // Stops exactly once the active chunk's target is reached, wherever
    // that lands — mid-clip or at a clip boundary. The *final* chunk's
    // target is the grand total itself, so pausing at "target - 0.01" would
    // stop just short of the real end and the clip would never fire
    // `ended` — leaving the sequence (and the scroll lock) stuck forever
    // with no further gesture able to resume it. Letting that last sliver
    // play out naturally instead means it reaches `ended` and finishes.
    const onTimeUpdate = (i: number) => () => {
      if (finished || !chunkActive || !ready || i !== activeIndex) return;
      const isFinalChunk = chunkTarget >= grandTotal() - 0.05;
      if (!isFinalChunk && elapsed() >= chunkTarget - 0.01) {
        clips[activeIndex].pause();
        chunkActive = false;
      }
    };
    const timeUpdateHandlers = clips.map((_, i) => onTimeUpdate(i));
    clips.forEach((clip, i) => clip.addEventListener("timeupdate", timeUpdateHandlers[i]));

    // Each scroll gesture (wheel notch, touch flick) starts one chunk of
    // real playback — never scrubbed via currentTime assignment on scroll
    // position, which is what caused the earlier jank — and ignores
    // further gestures until that chunk finishes.
    const startChunk = () => {
      if (finished || chunkActive) return;
      if (!started) {
        started = true;
        gsap.to(introEls, { autoAlpha: 0, duration: 0.35 });
      }
      if (!ready) {
        // Metadata not loaded yet (rare) — just play; the next timeupdate
        // tick will pick up the real duration once it arrives.
        clips[activeIndex].play().catch(() => {});
        return;
      }
      chunkTarget = Math.min(grandTotal(), elapsed() + grandTotal() / SCROLL_STEPS);
      chunkActive = true;
      clips[activeIndex].play().catch(() => {});
    };

    // Observer reads scroll *intent* (wheel/touch/pointer gestures), not
    // scroll position, and preventDefault keeps the page from moving
    // until the whole sequence has finished playing.
    const observer = Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      preventDefault: true,
      tolerance: 8,
      onUp: startChunk,
      onDown: startChunk,
    });

    return () => {
      observer.kill();
      if (!finished) {
        finished = true;
        unlockScroll();
      }
      skipToEndRef.current = () => {};
      clips.forEach((clip, i) => {
        clip.removeEventListener("ended", endedHandlers[i]);
        clip.removeEventListener("timeupdate", timeUpdateHandlers[i]);
        clip.removeEventListener("loadedmetadata", computeOffsets);
        clip.removeEventListener("play", playHandlers[i]);
      });
      if (finalFrameHandler) {
        clips[clips.length - 1].removeEventListener("loadedmetadata", finalFrameHandler);
      }
    };
  }, []);

  return (
    // Phones get a shorter box than desktop's full 100svh: these clips are
    // 16:9, and object-cover on a literal full-height portrait box crops
    // down to a thin sliver of the frame. 78svh keeps it edge-to-edge
    // (still no letterbox bars) while showing meaningfully more of each
    // shot — the fullest a phone screen can go without losing the room.
    <section
      id="hero-sequence"
      className="relative h-[78svh] w-full overflow-hidden bg-charcoal md:h-[100svh]"
    >
      <div className="contents">
        {CLIP_SOURCES.map((src, i) => (
          <video
            key={src}
            ref={(el) => {
              videoRefs.current[i] = el;
            }}
            className="absolute inset-0 h-full w-full object-cover"
            src={src}
            poster={i === 0 ? FIRST_CLIP_POSTER : undefined}
            muted
            playsInline
            preload="none"
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20 md:via-black/15 md:to-black/25" />

      {/* ── Phones ── */}
      <button
        ref={mobileSkipBtnRef}
        type="button"
        onClick={() => skipToEndRef.current()}
        aria-label="Skip intro animation"
        className="group absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-white/90 backdrop-blur-md md:hidden"
      >
        Skip
        <span aria-hidden>→</span>
      </button>

      <div
        ref={mobileIntroRef}
        className="absolute inset-0 z-10 flex items-center justify-center px-5 text-center md:hidden"
      >
        <h1 className="max-w-[16rem] font-serif font-light italic leading-[1.15] text-white text-[clamp(1.3rem,5.5vw,1.7rem)]">
          Scroll to walk through a home we built.
        </h1>
      </div>

      <div
        ref={mobileEndRef}
        className="invisible absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center opacity-0 md:hidden"
      >
        <h2 className="max-w-[16rem] font-serif font-light italic leading-[1.1] text-white text-[clamp(1.5rem,6.5vw,2.1rem)]">
          Kitchens, thoughtfully made.
        </h2>
        <Link
          href="/#gallery"
          className="group mt-6 inline-flex items-center gap-2 border border-white/25 bg-white/10 px-6 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-ink"
        >
          Explore Our Kitchens
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>

      {/* ── Desktop/tablet ── */}
      <button
        ref={desktopSkipBtnRef}
        type="button"
        onClick={() => skipToEndRef.current()}
        aria-label="Skip intro animation"
        className="group absolute bottom-10 right-10 z-20 hidden items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.25em] text-white/90 backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white hover:text-ink md:inline-flex"
      >
        Skip
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </button>

      <div
        ref={desktopIntroRef}
        className="absolute inset-0 z-10 hidden items-center justify-center px-6 text-center md:flex"
      >
        <h1 className="max-w-2xl font-serif font-light italic leading-[1.1] text-white text-[clamp(1.9rem,5.2vw,3.5rem)]">
          Scroll to walk through a home we built.
        </h1>
      </div>

      <div
        ref={desktopEndRef}
        className="invisible absolute inset-0 z-10 hidden flex-col items-center justify-center px-6 text-center opacity-0 md:flex"
      >
        <h2 className="max-w-2xl font-serif font-light italic leading-[1.05] text-white text-[clamp(2.25rem,6vw,4.5rem)]">
          Kitchens, thoughtfully made.
        </h2>
        <Link
          href="/#gallery"
          className="group mt-10 inline-flex items-center gap-3 border border-white/25 bg-white/10 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.25em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-ink"
        >
          Explore Our Kitchens
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
