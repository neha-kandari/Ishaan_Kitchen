"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { cld } from "@/lib/cloudinary";

const kitchenVideo = cld("/local-kitchen-vs-ishaan-kitchen.mp4");

// ── Icons ──────────────────────────────────────────────────
const TermiteIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3c-2.5 0-5 2-5 5 0 1.8.9 3.2 2.2 4.2L7.5 17h9l-1.7-4.8C16.1 11.2 17 9.8 17 8c0-3-2.5-5-5-5z" />
    <path d="M10 17l-1.5 3.5M14 17l1.5 3.5M5.5 6.5L3 5M18.5 6.5L21 5M5 10H2M22 10h-3" />
    <circle cx="10" cy="8" r=".8" fill="currentColor" stroke="none" />
    <circle cx="14" cy="8" r=".8" fill="currentColor" stroke="none" />
  </svg>
);
const FungusIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="10" r="5" />
    <path d="M12 15v5M9 20h6" />
    <circle cx="10" cy="9" r=".8" fill="currentColor" stroke="none" />
    <circle cx="14" cy="10" r=".8" fill="currentColor" stroke="none" />
    <path d="M9 7.5c.5-1 1.5-1.5 3-1.5" />
  </svg>
);
const FlaskIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 3h6M8.5 3L5 13c-1 2.5.5 5 3 6h8c2.5-1 4-3.5 3-6L15.5 3" />
    <path d="M7.5 13h9" />
    <circle cx="10" cy="17" r=".8" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="15.5" r=".6" fill="currentColor" stroke="none" />
  </svg>
);

// ── Layout constants ───────────────────────────────────────
const LABEL_W = 44;
const DOT_GAP = 8;
const DOT_D = 10;
const LINE_X = LABEL_W + DOT_GAP + DOT_D / 2;
const COL_W = LINE_X + DOT_D / 2 + 14;

const FILLED_CLR = "#1E0E06";
const EMPTY_CLR = "rgba(122,88,64,0.22)";

const YEARS = [0, 5, 10, 15, 20, 25];

const ITEMS = [
  {
    num: "01",
    Icon: TermiteIcon,
    title: "Termite Safe",
    desc: "Local kitchens are usually built in wood and attract termites, slowly getting eaten from the inside over time. Ishaan Kitchen doesn't offer termites any food, so your kitchen stays safe and termite free for years.",
  },
  {
    num: "02",
    Icon: FungusIcon,
    title: "Fungus Safe",
    desc: "Wood used by local kitchens is highly susceptible to fungal and microbial growth in the humid kitchen environment. Ishaan Kitchen's surfaces are naturally non-porous and resist fungus, keeping your kitchen hygienic for decades.",
  },
  {
    num: "03",
    Icon: FlaskIcon,
    title: "Formaldehyde Safe",
    desc: "MDF and plywood used in conventional local kitchens slowly off-gas formaldehyde for years. Ishaan Kitchen uses zero composite boards — completely formaldehyde free from day one.",
  },
];

// One shared layout, rearranged purely with CSS grid-template-areas at the
// md breakpoint — no JS device branching, so there's nothing for server
// and client to disagree about, and only ever one <video> instance.
export default function KitchenComparison() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeItem, setActiveItem] = useState(0);
  const [muted, setMuted] = useState(true);

  // Three hidden, off-screen copies of the right column — one per card held
  // open — so we can measure the TALLEST the card stack can ever get and
  // lock the video/timeline to that. This way switching which card is open
  // never resizes the video, since only one card is ever open at a time and
  // the layout is already sized for the worst case.
  const ghostRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const [ghostHeights, setGhostHeights] = useState<number[]>([0, 0, 0]);
  const colH = ghostHeights.some((h) => h > 0)
    ? Math.max(...ghostHeights)
    : null;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const listenerCleanupRef = useRef<(() => void) | null>(null);
  const isManual = useRef(false);
  const manualTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pause (and so mute the audio of) this autoplaying/looping video once it
  // scrolls out of view, resuming on the way back in — same fix applied to
  // MaxStorageSection's video, same reasoning: no point decoding frames and
  // driving the accordion's timeupdate handler for a video nobody can see.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const v = videoRef.current;
        if (!v) return;
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.15 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const observers: ResizeObserver[] = [];
    ghostRefs.current.forEach((el, i) => {
      if (!el) return;
      const obs = new ResizeObserver(() => {
        setGhostHeights((prev) => {
          const h = el.getBoundingClientRect().height;
          if (prev[i] === h) return prev;
          const next = [...prev];
          next[i] = h;
          return next;
        });
      });
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const setVideoRef = (node: HTMLVideoElement | null) => {
    if (listenerCleanupRef.current) {
      listenerCleanupRef.current();
      listenerCleanupRef.current = null;
    }
    videoRef.current = node;
    if (!node) return;
    const onTime = () => {
      if (!node.duration) return;
      const p = node.currentTime / node.duration;
      setProgress(p);
      if (!isManual.current) setActiveItem(Math.min(2, Math.floor(p * 3)));
    };
    node.addEventListener("timeupdate", onTime);
    listenerCleanupRef.current = () =>
      node.removeEventListener("timeupdate", onTime);
  };

  const handleItemClick = (i: number) => {
    setActiveItem(i);
    isManual.current = true;
    if (manualTimer.current) clearTimeout(manualTimer.current);
    manualTimer.current = setTimeout(() => {
      isManual.current = false;
    }, 6000);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  // Shared markup for the subtext + card stack. Used once, live and
  // interactive, and three more times (one card forced open each) purely
  // off-screen to measure the tallest the stack can get — see ghostRefs.
  const renderRightContent = (openIndex: number, interactive: boolean) => (
    <>
      <div className="kc-subtext">
        <p
          style={{
            fontFamily: "Cormorant Garamond, Georgia, serif",
            fontSize: "clamp(1.3rem,2.4vw,1.7rem)",
            fontWeight: 400,
            lineHeight: 1.25,
            letterSpacing: "-0.01em",
            color: "#1E0E06",
            marginBottom: 10,
          }}
        >
          Local kitchens feed termites.
          <br />
          Ishaan Kitchen starves them.
        </p>
        <p
          style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 14,
            fontWeight: 400,
            color: "#7A5840",
            lineHeight: 1.6,
          }}
        >
          This is how a conventional local kitchen and an Ishaan Kitchen
          behave after some time.
        </p>
      </div>

      <div className="kc-accordion flex flex-col gap-2.5">
        {ITEMS.map((item, i) => {
          const isOpen = i === openIndex;
          return (
            <button
              key={item.num}
              onClick={interactive ? () => handleItemClick(i) : undefined}
              tabIndex={interactive ? 0 : -1}
              aria-hidden={interactive ? undefined : true}
              data-cursor={interactive ? "open" : undefined}
              style={{
                width: "100%",
                textAlign: "left",
                background: isOpen ? FILLED_CLR : "#FAF5F0",
                border: `1px solid ${isOpen ? FILLED_CLR : "rgba(200,173,150,0.8)"}`,
                borderRadius: 10,
                padding: "14px 16px",
                transition:
                  "background 0.55s cubic-bezier(0.16,1,0.3,1), border-color 0.55s cubic-bezier(0.16,1,0.3,1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    flexShrink: 0,
                    lineHeight: 0,
                    color: isOpen ? "rgba(245,237,227,0.8)" : "#372314",
                    transition: "color 0.4s",
                  }}
                >
                  <item.Icon />
                </span>
                <span
                  style={{
                    flex: 1,
                    fontFamily: "Cormorant Garamond, Georgia, serif",
                    fontSize: 15.5,
                    fontWeight: 400,
                    color: isOpen ? "#FAF5F0" : "#1E0E06",
                    transition: "color 0.4s",
                  }}
                >
                  {item.title}
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 12,
                    fontWeight: 400,
                    color: isOpen
                      ? "rgba(245,237,227,0.4)"
                      : "rgba(122,88,64,0.4)",
                    letterSpacing: "0.04em",
                    transition: "color 0.4s",
                  }}
                >
                  {item.num}
                </span>
              </div>
              <div
                style={{
                  overflow: "hidden",
                  maxHeight: isOpen ? 120 : 0,
                  opacity: isOpen ? 1 : 0,
                  transition:
                    "max-height 0.55s cubic-bezier(0.16,1,0.3,1), opacity 0.4s cubic-bezier(0.16,1,0.3,1)",
                }}
              >
                <p
                  style={{
                    marginTop: 10,
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 12.5,
                    fontWeight: 400,
                    color: "rgba(245,237,227,0.65)",
                    lineHeight: 1.65,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );

  const dotFilled = (i: number) =>
    progress >= (i === 0 ? 0 : i / (YEARS.length - 1) - 0.01);

  const trackLen = colH ? colH - DOT_D : 0;
  const cursorTop = DOT_D / 2 + trackLen * progress;

  return (
    <section ref={sectionRef} className="bg-beige px-5 py-14 md:px-14 md:py-18">
      <div className="mx-auto max-w-[1280px]">
        <div className="kc-grid">
          {/* Timeline — desktop only */}
          <div
            className="kc-timeline relative"
            style={{ height: colH ?? "auto" }}
          >
            <div
              style={{
                position: "absolute",
                left: LINE_X - 0.5,
                top: DOT_D / 2,
                bottom: DOT_D / 2,
                width: 1,
                background: "rgba(100,92,82,0.18)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: LINE_X - 0.5,
                top: DOT_D / 2,
                width: 1,
                height: trackLen ? trackLen * progress : 0,
                background: FILLED_CLR,
                transition: "height 0.25s linear",
                pointerEvents: "none",
              }}
            />
            {colH && (
              <div
                style={{
                  position: "absolute",
                  left: LINE_X - DOT_D / 2,
                  top: cursorTop - DOT_D / 2,
                  width: DOT_D,
                  height: DOT_D,
                  transition: "top 0.25s linear",
                  zIndex: 4,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: -5,
                    borderRadius: "50%",
                    border: `1.5px solid ${FILLED_CLR}`,
                    opacity: 0.2,
                  }}
                />
                <div
                  style={{
                    width: DOT_D,
                    height: DOT_D,
                    borderRadius: "50%",
                    background: FILLED_CLR,
                  }}
                />
              </div>
            )}
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {YEARS.map((yr, i) => {
                const filled = dotFilled(i);
                const isLast = i === YEARS.length - 1;
                const dSize = isLast ? 8 : DOT_D;
                return (
                  <div
                    key={yr}
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: LABEL_W,
                        textAlign: "left",
                        flexShrink: 0,
                        fontFamily: "Manrope, sans-serif",
                        fontSize: 11,
                        fontWeight: filled && !isLast ? 500 : 400,
                        lineHeight: 1,
                        userSelect: "none",
                        whiteSpace: "nowrap",
                        color:
                          filled && !isLast
                            ? "#1E0E06"
                            : "rgba(122,88,64,0.45)",
                        transition: "color 0.5s",
                      }}
                    >
                      {yr} yr
                    </span>
                    <div style={{ width: DOT_GAP, flexShrink: 0 }} />
                    <div
                      style={{
                        flexShrink: 0,
                        width: dSize,
                        height: dSize,
                        borderRadius: "50%",
                        background: filled
                          ? FILLED_CLR
                          : isLast
                            ? "rgba(122,88,64,0.25)"
                            : EMPTY_CLR,
                        zIndex: 3,
                        position: "relative",
                        transition: "background 0.5s cubic-bezier(0.16,1,0.3,1)",
                        alignSelf: "center",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Heading — sits above the video's own column */}
          <div className="kc-heading">
            <h2
              style={{
                fontFamily: "Cormorant Garamond, Georgia, serif",
                fontSize: "clamp(1.9rem,5vw,2.6rem)",
                lineHeight: 1.1,
                letterSpacing: "-0.01em",
              }}
            >
              <span style={{ fontWeight: 300, color: "rgba(30,14,6,0.4)" }}>
                Local kitchen vs.{" "}
              </span>
              <span style={{ fontWeight: 400, color: "#1E0E06" }}>
                Ishaan kitchen.
              </span>
            </h2>
          </div>

          {/* Video — its top edge is what the timeline and right column align to */}
          <div className="kc-video">
            <div
              className="kc-video-box"
              style={
                {
                  "--kc-h-box": colH ? `${colH}px` : undefined,
                } as CSSProperties
              }
            >
                <video
                  ref={setVideoRef}
                  src={kitchenVideo}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <button
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  data-cursor="open"
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "rgba(245,237,227,0.88)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(255,255,255,0.45)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {muted ? (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1E0E06"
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
                      stroke="#1E0E06"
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
              <div style={{ display: "flex", marginTop: 10 }}>
                {["Local Kitchen", "Ishaan Kitchen"].map((l, i) => (
                  <span
                    key={l}
                    style={{
                      flex: 1,
                      textAlign: "center",
                      fontFamily: "Manrope, sans-serif",
                      fontSize: 13,
                      fontWeight: 400,
                      color: i === 0 ? "rgba(122,88,64,0.5)" : "#1E0E06",
                    }}
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>

          {/* Right: subtext + accordion — height follows the ghost-measured max below, not its own live content */}
          <div className="kc-right">
            {renderRightContent(activeItem, true)}
          </div>
        </div>
      </div>

      {/* Hidden, off-screen: one copy per card forced open, used only to
          measure the tallest the right column can ever get (see ghostRefs). */}
      {[0, 1, 2].map((gi) => (
        <div
          key={gi}
          aria-hidden="true"
          ref={(el) => {
            ghostRefs.current[gi] = el;
          }}
          className="kc-right"
          style={{
            position: "absolute",
            visibility: "hidden",
            pointerEvents: "none",
            top: 0,
            left: -99999,
            width: 390,
          }}
        >
          {renderRightContent(gi, false)}
        </div>
      ))}

      <style>{`
        .kc-grid {
          display: grid;
          row-gap: 10px;
          column-gap: 24px;
          grid-template-columns: 1fr;
          grid-template-areas: "heading" "video" "right";
        }
        .kc-timeline { display: none; }
        .kc-heading { grid-area: heading; }
        .kc-video { grid-area: video; }
        .kc-video-box {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          background: #111;
          aspect-ratio: 16 / 11;
        }
        .kc-right { grid-area: right; display: flex; flex-direction: column; gap: 24px; }
        @media (min-width: 768px) {
          .kc-grid {
            row-gap: 10px;
            column-gap: 28px;
            align-items: start;
            grid-template-columns: ${COL_W}px 1fr 390px;
            grid-template-rows: auto auto;
            grid-template-areas:
              ".        heading ."
              "timeline video    right";
          }
          .kc-timeline { display: block; grid-area: timeline; }
          /* Video height follows the right column's natural content height,
             instead of the right column stretching to match a tall video. */
          .kc-video-box {
            aspect-ratio: auto;
            height: var(--kc-h-box, auto);
            transition: height 0.3s ease;
          }
          .kc-right { justify-content: flex-start; }
        }
      `}</style>
    </section>
  );
}
