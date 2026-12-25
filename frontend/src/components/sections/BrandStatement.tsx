import Link from "next/link";
import Reveal from "@/components/Reveal";
import ZoomImage from "@/components/ZoomImage";
import { unsplash } from "@/lib/images";
import { cld } from "@/lib/cloudinary";

const PRIMARY = [
  {
    n: "01",
    title: "Kitchen Design",
    desc: "End-to-end kitchens in stone and solid joinery — designed, built and installed by one team.",
    img: cld("/gallery/kitchen/kitchen-05.jpg"),
    alt: "Modern Ishaan Kitchen with island seating",
    href: "/gallery?type=kitchen",
  },
  {
    n: "02",
    title: "Wardrobe Design",
    desc: "Sliding, corner and walk-in wardrobe systems, tailored to your bedroom and how you dress.",
    img: cld("/gallery/wardrobe/wardrobe-05.jpg"),
    alt: "Walk-in Ishaan wardrobe with backlit glass shutters",
    href: "/gallery?type=wardrobe",
  },
  {
    n: "03",
    title: "Bathroom Design",
    desc: "Vanity units, storage and wet-area fit-outs finished with the same joinery and stone detailing as our kitchens.",
    img: unsplash("1584622650111-993a426fbf0a", 1200, 900),
    alt: "Modern bathroom with dark vanity and glass shower",
    href: "/gallery?type=bathroom",
  },
  {
    n: "04",
    title: "TV Panel Designing",
    desc: "Media walls and TV units in matching joinery, finished to blend into the rest of the room.",
    img: unsplash("1649070608089-de12f3514129", 1200, 900),
    alt: "Living room with a wall-mounted TV and a wood media console",
    href: "/gallery?type=tvpanel",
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

        {/* Primary services — a horizontally swipeable, snap-scrolling row
        on phones (full grid would force a long vertical stack), reverting
        to the even 4-column grid from md up. */}
        <div className="-mx-6 flex min-h-0 gap-4 overflow-x-auto px-6 pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:flex-1 md:grid-cols-4 md:gap-7 md:overflow-visible md:px-0 md:pb-0">
          {PRIMARY.map((p, i) => (
            <Reveal
              key={p.n}
              delay={i * 0.08}
              className="w-[68vw] max-w-[260px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none"
            >
              <Link
                href={p.href}
                data-cursor="view"
                className="group relative block aspect-[3/4] cursor-none overflow-hidden rounded-sm sm:aspect-[4/3] md:aspect-auto md:h-full"
              >
                <div className="img-zoom absolute inset-0 overflow-hidden">
                  <ZoomImage
                    src={p.img}
                    alt={p.alt}
                    sizes="(min-width: 768px) 25vw, 68vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent transition-opacity duration-500 group-hover:from-ink/90" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-9">
                  <p className="mb-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-cream/70 md:mb-2 md:text-[10px] md:tracking-[0.25em]">
                    {p.n} — Primary Service
                  </p>
                  <h3 className="mb-1.5 font-serif text-[1.35rem] leading-tight text-cream md:mb-2.5 md:text-[clamp(1.6rem,2.6vw,2.4rem)]">
                    {p.title}
                  </h3>
                  <p className="max-w-[230px] text-[11.5px] leading-relaxed text-cream/75 md:max-w-[380px] md:text-[13px]">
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
