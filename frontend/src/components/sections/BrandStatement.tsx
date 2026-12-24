import Link from "next/link";
import Reveal from "@/components/Reveal";
import ZoomImage from "@/components/ZoomImage";
import { unsplash } from "@/lib/images";

const PRIMARY = [
  {
    n: "01",
    title: "Kitchen Design",
    desc: "End-to-end kitchens in stone and solid joinery — designed, built and installed by one team.",
    img: "/gallery/kitchen/kitchen-05.jpg",
    alt: "Modern Ishaan Kitchen with island seating",
    href: "/gallery?type=kitchen",
  },
  {
    n: "02",
    title: "Wardrobe Design",
    desc: "Sliding, corner and walk-in wardrobe systems, tailored to your bedroom and how you dress.",
    img: "/gallery/wardrobe/wardrobe-05.jpg",
    alt: "Walk-in Ishaan wardrobe with backlit glass shutters",
    href: "/gallery?type=wardrobe",
  },
  {
    n: "03",
    title: "Bathroom Design",
    desc: "Vanity units, storage and wet-area fit-outs finished with the same joinery and stone detailing as our kitchens.",
    img: unsplash("1584622650111-993a426fbf0a", 1200, 900),
    alt: "Modern bathroom with dark vanity and glass shower",
    href: "/contact",
  },
  {
    n: "04",
    title: "TV Panel Designing",
    desc: "Media walls and TV units in matching joinery, finished to blend into the rest of the room.",
    img: unsplash("1649070608089-de12f3514129", 1200, 900),
    alt: "Living room with a wall-mounted TV and a wood media console",
    href: "/contact",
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
              Four crafts. <em>One studio.</em>
            </h2>
          </Reveal>
        </div>

        {/* Primary services */}
        <div className="grid min-h-0 grid-cols-1 gap-5 md:flex-1 md:grid-cols-4 md:gap-7">
          {PRIMARY.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.08} className="md:h-full">
              <Link
                href={p.href}
                data-cursor="view"
                className="group relative block aspect-[4/3] cursor-none overflow-hidden rounded-sm md:aspect-auto md:h-full"
              >
                <div className="img-zoom absolute inset-0 overflow-hidden">
                  <ZoomImage
                    src={p.img}
                    alt={p.alt}
                    sizes="(min-width: 768px) 25vw, 100vw"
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
                  <p className="max-w-[380px] text-[13px] leading-relaxed text-cream/75">
                    {p.desc}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
