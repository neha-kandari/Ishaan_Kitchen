import InViewReveal from "@/components/InViewReveal";

/** Same stroke-icon language as ProcessSection — 24x24, 1.6 stroke, round
 * caps, currentColor — one per spec row. */
function IconLegs() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M6 4v9M18 4v9M4 13h16M8 13v7M16 13v7" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
function IconColumns() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M8 3v18M16 3v18" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}
function IconDepth() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M12 3 20 8v8l-8 5-8-5V8l8-5Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M12 3v10M4 8l8 5 8-5" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}
function IconSlab() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="3.5" y="9" width="17" height="6" rx="1" stroke="currentColor" strokeWidth={1.6} />
    </svg>
  );
}
function IconPanel() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M12 3v7" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
      <rect x="7" y="10" width="10" height="10" rx="1.2" stroke="currentColor" strokeWidth={1.6} />
    </svg>
  );
}
function IconTileArea() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="4" y="4" width="16" height="16" rx="1.2" stroke="currentColor" strokeWidth={1.6} />
      <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth={1.3} />
    </svg>
  );
}
function IconRect() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="6" y="3.5" width="12" height="17" rx="1.2" stroke="currentColor" strokeWidth={1.6} />
    </svg>
  );
}
function IconCube() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path d="M4 7.5 12 4l8 3.5-8 3.5-8-3.5Z" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M4 7.5V16l8 3.5V11M20 7.5V16l-8 3.5" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
function IconGear() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth={1.6} />
      <path
        d="M12 3.5v2.1M12 18.4v2.1M20.5 12h-2.1M5.6 12H3.5M18 6l-1.5 1.5M7.5 16.5 6 18M18 18l-1.5-1.5M7.5 7.5 6 6"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconFrameCorners() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path
        d="M8 4H5a1 1 0 0 0-1 1v3M16 4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3M16 20h3a1 1 0 0 0 1-1v-3"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const specs = [
  { label: "Legs", value: "100 mm", note: "fixed or adjustable", Icon: IconLegs },
  { label: "Lower Cabinet Height", value: "720 mm", Icon: IconColumns },
  { label: "Lower Cabinet Depth", value: "600 mm", Icon: IconDepth },
  { label: "Top Patta (Countertop)", value: "20 mm", note: "thickness", Icon: IconSlab },
  { label: "Slab (Back Panel)", value: "20 mm", note: "thickness", Icon: IconPanel },
  { label: "Cooking Area (above slab)", value: "600 mm", Icon: IconTileArea },
  { label: "Top Cabinet Height", value: "600 mm", Icon: IconRect },
  { label: "Top Cabinet Depth", value: "370 mm", Icon: IconCube },
];

export default function StandardCustomizationSection() {
  return (
    <section className="bg-cream py-10 md:flex md:min-h-[60vh] md:items-center md:py-10">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-16 lg:px-24">
        <div className="grid gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:items-center md:gap-12 lg:gap-16">
          <InViewReveal>
            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              08 — Standard Customisation
            </p>
            <h2 className="font-serif font-light leading-[1.05] tracking-tight text-ink text-[clamp(1.5rem,2.6vw,2.3rem)] md:whitespace-nowrap">
              Every detail, <em>pre-specified.</em>
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-stone-text">
              The defaults we build to before a single colour, finish or handle is chosen —
              every one fully customisable to your space.
            </p>

            <div className="mt-5 inline-flex items-start gap-2.5 rounded-lg border border-accent/25 bg-accent/5 py-2.5 pl-3 pr-4">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-cream">
                <IconGear />
              </span>
              <p className="text-[12px] leading-snug text-ink">
                <span className="font-medium">Fully customisable</span> — colours, finishes,
                materials, handles &amp; layout, made to fit your space.
              </p>
            </div>
          </InViewReveal>

          <InViewReveal delay={80}>
            <div className="mb-3 flex items-center gap-2 text-stone-text">
              <IconFrameCorners />
              <span className="text-[11px] font-medium uppercase tracking-[0.12em]">
                Key Features &amp; Specifications
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {specs.map(({ label, value, note, Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-stone/40 bg-white/70 p-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-colors hover:border-accent/35 hover:bg-white"
                >
                  <span className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-ink/5 text-ink">
                    <Icon />
                  </span>
                  <p className="text-[10.5px] font-medium uppercase leading-tight tracking-[0.03em] text-stone-text">
                    {label}
                  </p>
                  <p className="mt-1.5 font-poppins text-[16px] font-medium leading-tight text-ink">
                    {value}
                  </p>
                  {note ? <p className="mt-0.5 text-[10.5px] text-stone-text">{note}</p> : null}
                </div>
              ))}
            </div>
          </InViewReveal>
        </div>
      </div>
    </section>
  );
}
