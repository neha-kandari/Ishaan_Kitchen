const BRANDS = [
  { name: "Blum", src: "/brand-logos/blum.png" },
  { name: "Hettich", src: "/brand-logos/Hettich.png" },
  { name: "CenturyPly", src: "/brand-logos/centuryply.png" },
  { name: "Merino Laminates", src: "/brand-logos/merino-laminates.png" },
  { name: "Innox", src: "/brand-logos/Innox.png" },
  { name: "SkyDecor", src: "/brand-logos/skydecor.png" },
  { name: "Greenply", src: "/brand-logos/GreenPly.png" },
  { name: "Action Tesa", src: "/brand-logos/Tessa.png" },
];

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// Even grids only — every row holds the same number of logos, nothing
// wraps onto a ragged last row, and nothing repeats.
const MOBILE_COLS = 2;
const DESKTOP_COLS = 4;

export default function BrandsSection() {
  const mobileRows = chunk(BRANDS, MOBILE_COLS);
  const desktopRows = chunk(BRANDS, DESKTOP_COLS);

  return (
    <section className="bg-cream py-14 md:py-20">
      <div className="mx-auto max-w-[1600px] px-6 md:px-16 lg:px-24">
        <div className="flex flex-col gap-10 md:flex-row md:items-center md:gap-16">
          {/* ── Left: heading. ── */}
          <div className="shrink-0 md:w-[280px]">
            <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              Trusted Materials &amp; Hardware
            </p>
            <h2 className="font-serif font-light leading-[1.08] text-ink text-[clamp(1.9rem,4vw,3rem)]">
              Brands we <em>build with.</em>
            </h2>
          </div>

          {/* ── Right: a plain static grid — no card backgrounds, no
          scroll/marquee, just the logos themselves with a thin rule
          between rows. ── */}
          <div className="flex-1 md:hidden">
            {mobileRows.map((row, ri) => (
              <div
                key={ri}
                className={`grid grid-cols-2 ${ri < mobileRows.length - 1 ? "border-b border-stone/30" : ""}`}
              >
                {row.map((b) => (
                  <div key={b.name} className="flex items-center px-4 py-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.src} alt={b.name} className="h-7 w-auto max-w-[120px] object-contain" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="hidden flex-1 md:block">
            {desktopRows.map((row, ri) => (
              <div
                key={ri}
                className={`grid grid-cols-4 ${ri < desktopRows.length - 1 ? "border-b border-stone/30" : ""}`}
              >
                {row.map((b) => (
                  <div key={b.name} className="flex items-center px-6 py-8 lg:px-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.src} alt={b.name} className="h-9 w-auto max-w-[150px] object-contain" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
