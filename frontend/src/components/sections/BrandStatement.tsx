import Reveal from "@/components/Reveal";
import ZoomImage from "@/components/ZoomImage";
import { unsplash } from "@/lib/images";

const PRIMARY = [
  {
    n: "01",
    title: "Kitchen Design",
    desc: "End-to-end kitchens in stone and solid joinery — designed, built and installed by one team.",
    img: unsplash("1663811397261-916af74a9363", 1000, 750),
    alt: "Contemporary stone kitchen design",
  },
  {
    n: "02",
    title: "Wardrobe Design",
    desc: "Sliding, corner and walk-in wardrobe systems, tailored to your bedroom and how you dress.",
    img: unsplash("1752407828514-660d6945d392", 1000, 750),
    alt: "Veneer wardrobe with bronze hardware",
  },
];

export default function BrandStatement() {
  return (
    <section className="flex flex-col border-b border-ink/10 bg-cream py-14 md:h-[70vh] md:min-h-[520px] md:py-10">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-6 md:h-full md:px-16 lg:px-24">
        <div className="mb-7 shrink-0 md:mb-8">
          <Reveal>
            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
              02 — What We Offer
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="max-w-[640px] font-serif font-light leading-[1.08] text-ink text-[clamp(2rem,3.8vw,3rem)]">
              Two crafts. <em>One studio.</em>
            </h2>
          </Reveal>
        </div>

        {/* Primary services */}
        <div className="grid min-h-0 grid-cols-1 gap-5 md:flex-1 md:grid-cols-2 md:gap-7">
          {PRIMARY.map((p, i) => (
            <Reveal
              key={p.n}
              delay={i * 0.08}
              className="group relative aspect-[4/3] cursor-none overflow-hidden rounded-sm md:aspect-auto md:h-full"
              data-cursor="view"
            >
              <div className="img-zoom absolute inset-0 overflow-hidden">
                <ZoomImage
                  src={p.img}
                  alt={p.alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent transition-opacity duration-500 group-hover:from-ink/90" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.25em] text-cream/70">
                  {p.n} — Primary Service
                </p>
                <h3 className="mb-2.5 font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight text-cream">
                  {p.title}
                </h3>
                <p className="mb-4 max-w-[380px] text-[13px] leading-relaxed text-cream/75">
                  {p.desc}
                </p>
                <span className="inline-flex items-center gap-2 border-b border-cream/40 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-300 group-hover:border-cream">
                  Explore
                  <svg
                    width="14"
                    height="11"
                    viewBox="0 0 16 12"
                    fill="none"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    <path d="M0 6h14M9 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
