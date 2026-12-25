import { cld } from "@/lib/cloudinary";

// Isolated transparent/flat marks, shown bare on the section's cream
// background rather than in a boxed tile.
const BRANDS = [
  { name: "Blum", src: cld("/brand-logos/blum.png") },
  { name: "Hettich", src: cld("/brand-logos/Hettich.png") },
  { name: "Centuryply", src: cld("/brand-logos/centuryply.png") },
  { name: "Merino Laminates", src: cld("/brand-logos/merino-laminates.png") },
  { name: "Innox", src: cld("/brand-logos/Innox.png") },
  { name: "Skydecor", src: cld("/brand-logos/skydecor.png") },
  { name: "Greenply", src: cld("/brand-logos/GreenPly.png") },
  { name: "Tesa", src: cld("/brand-logos/Tessa.png") },
  { name: "Ebco", src: cld("/brand-logos/ebco.jpg") },
  { name: "Greenlam", src: cld("/brand-logos/greenlam.jpg") },
  { name: "Inox", src: cld("/brand-logos/inox.jpg") },
  { name: "Meraki", src: cld("/brand-logos/meraki.png") },
];

export default function BrandsSection() {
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

          {/* ── Right: logos bare on the cream background, in a clean grid.
          Every mark is held to the same fixed height (width free to vary
          with its own aspect ratio) so they read as one consistent row
          instead of some logos looking bigger just because their source
          file has more canvas around the mark. ── */}
          <div className="grid flex-1 grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 md:gap-x-10 md:gap-y-10">
            {BRANDS.map((b) => (
              <div key={b.name} className="flex h-10 items-center justify-center sm:h-12">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.src}
                  alt={b.name}
                  className="h-9 w-auto max-w-full object-contain sm:h-11"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
