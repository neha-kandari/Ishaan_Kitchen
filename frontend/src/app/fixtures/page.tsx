import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InViewReveal from "@/components/InViewReveal";
import { unsplash } from "@/lib/images";

export const metadata: Metadata = {
  title: "Fixtures | Arka Kitchen Studio",
  description:
    "Hardware, taps and lighting — the fixtures that finish every Arka kitchen, specified down to the last detail.",
};

const fixtureGroups = [
  {
    category: "Hardware",
    label: "01 — HARDWARE",
    intro:
      "Pulls, knobs and edge profiles, cast and finished to our specification. The detail that's touched every day.",
    items: [
      {
        name: "Unlacquered Brass Pull",
        finish: "Living Patina",
        origin: "Custom-cast",
        care: "Allow to patina naturally. Clean with dry cloth.",
        desc: "A hardware piece that transforms over time — the mark of a kitchen that has been lived in.",
        img: unsplash("1619976553860-b7ffbe9a093b", 500, 600),
        alt: "Brass cabinet hardware detail",
      },
      {
        name: "Brushed Steel Edge Pull",
        finish: "Linear Brush",
        origin: "Custom-fabricated",
        care: "Wipe in direction of grain. Mild detergent.",
        desc: "A near-invisible profile for handle-free cabinetry — precision over ornament.",
        img: unsplash("1603323978104-4c1c0d1bfc72", 500, 600),
        alt: "Brushed steel edge pull detail",
      },
      {
        name: "Knurled Brass Knob",
        finish: "Satin",
        origin: "Custom-cast",
        care: "Wipe clean with soft, dry cloth.",
        desc: "A tactile grip with a fine knurled texture — a quiet, deliberate accent.",
        img: unsplash("1639405069836-f82aa6dcb900", 500, 600),
        alt: "Knurled brass cabinet knob",
      },
    ],
  },
  {
    category: "Taps & Sinks",
    label: "02 — TAPS & SINKS",
    intro:
      "Precision-engineered mixers and basins, chosen for how they perform at the sink every single day.",
    items: [
      {
        name: "Arc Pull-Down Mixer",
        finish: "Brushed Gunmetal",
        origin: "Germany",
        care: "Wipe dry after use. Avoid abrasive cleaners.",
        desc: "A single sweeping arc with a pull-down spray head — built for a working kitchen.",
        img: unsplash("1671197244266-73129c97c096", 500, 600),
        alt: "Kitchen mixer tap over a stone sink",
      },
      {
        name: "Undermount Stone Basin",
        finish: "Honed",
        origin: "Custom-fabricated",
        care: "Seal annually. Rinse after acidic spills.",
        desc: "A basin cut from the same slab as the counter — an uninterrupted surface.",
        img: unsplash("1758448755927-e5c5ae14790c", 500, 600),
        alt: "Stone undermount sink in a kitchen island",
      },
      {
        name: "Filtered Water Tap",
        finish: "Matte Black",
        origin: "Custom-fabricated",
        care: "Replace filter cartridge biannually.",
        desc: "Instant filtered water at the counter — a second tap set flush beside the mixer.",
        img: unsplash("1663811396777-05505d999151", 500, 600),
        alt: "Matte black filtered water tap",
      },
    ],
  },
  {
    category: "Lighting",
    label: "03 — LIGHTING",
    intro:
      "Layered illumination — task, ambient and accent — specified room by room, never an afterthought.",
    items: [
      {
        name: "Linear Under-Cabinet LED",
        finish: "Warm White, 2700K",
        origin: "Custom-specified",
        care: "No maintenance. Dimmable via wall control.",
        desc: "Continuous task lighting along every counter run, concealed behind the cabinet lip.",
        img: unsplash("1758565811438-23e44c7c65fa", 500, 600),
        alt: "Under-cabinet lighting on a kitchen counter",
      },
      {
        name: "Brass Pendant Cluster",
        finish: "Aged Brass",
        origin: "Custom-fabricated",
        care: "Dust with soft cloth. Allow natural patina.",
        desc: "A trio of pendants over the island — the single decorative gesture in the room.",
        img: unsplash("1643949915134-73a4c880f7c7", 500, 600),
        alt: "Brass pendant lights over a kitchen island",
      },
      {
        name: "Recessed Accent Downlight",
        finish: "Matte Black Trim",
        origin: "Custom-specified",
        care: "No maintenance. Integrated with smart dimming.",
        desc: "Quiet, recessed accent light that draws the eye to material and texture, not fixtures.",
        img: unsplash("1722605090433-41d1183a792d", 500, 600),
        alt: "Recessed accent lighting in a kitchen ceiling",
      },
    ],
  },
];

export default function FixturesPage() {
  return (
    <div className="bg-bg">
      {/* Hero */}
      <div className="relative h-[65vh] overflow-hidden">
        <Image
          src={unsplash("1758565811438-23e44c7c65fa", 1600, 900)}
          alt="Brass hardware detail in a kitchen"
          fill
          priority
          className="hero-img-ken object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark/30 to-dark/60" />
        <div className="absolute bottom-16 left-8 text-bg-warm md:left-16">
          <p className="mb-4 text-label text-accent">FIXTURES</p>
          <h1 className="text-display text-[clamp(2.8rem,5.5vw,6.5rem)] leading-[1.02]">
            The Detail Is
            <br />
            <em>in the Fixtures.</em>
          </h1>
        </div>
        <style>{`
          @keyframes ken-burns { 0% { transform: scale(1); } 100% { transform: scale(1.08); } }
          .hero-img-ken { animation: ken-burns 12s ease-in-out infinite alternate; }
        `}</style>
      </div>

      {/* Intro */}
      <div className="mx-auto max-w-screen-xl px-8 py-20 md:px-16">
        <InViewReveal>
          <p className="max-w-[680px] text-body text-[18px] leading-[1.8] text-ink-muted">
            Hardware, taps and lighting are the last decisions made and the
            first things touched. Every fixture is specified to our own
            standard — chosen for how it feels in the hand, how it performs
            under daily use, and how it ages alongside the kitchen.
          </p>
        </InViewReveal>
      </div>

      {/* Fixture groups */}
      {fixtureGroups.map((group, gi) => (
        <section
          key={group.category}
          className={`${gi % 2 === 0 ? "bg-bg" : "bg-bg-warm"} py-20`}
        >
          <div className="mx-auto max-w-screen-xl px-8 md:px-16">
            <InViewReveal>
              <div className="mb-16 flex items-end justify-between border-b border-border pb-8">
                <div>
                  <p className="mb-3 text-label text-accent">{group.label}</p>
                  <h2 className="text-display text-[clamp(1.8rem,3vw,3rem)] text-ink">
                    {group.category}
                  </h2>
                </div>
                <p className="hidden max-w-[360px] text-body text-sm text-ink-muted md:block">
                  {group.intro}
                </p>
              </div>
            </InViewReveal>

            <div className="h-scroll-container gap-6 pb-6">
              {group.items.map((item, i) => (
                <div
                  key={item.name}
                  className="h-scroll-item group w-[min(340px,78vw)] cursor-none"
                  data-cursor="view"
                >
                  <InViewReveal delay={i * 80}>
                    <div className="img-zoom relative mb-6 aspect-[5/6] overflow-hidden">
                      <Image
                        src={item.img}
                        alt={item.alt}
                        fill
                        className="object-cover"
                        sizes="(min-width: 768px) 340px, 78vw"
                      />
                    </div>
                    <p className="mb-2 text-label text-accent">
                      {item.finish} · {item.origin}
                    </p>
                    <h3 className="mb-3 text-display text-[22px] text-ink">
                      {item.name}
                    </h3>
                    <p className="mb-3 text-body text-sm text-ink-muted">
                      {item.desc}
                    </p>
                    <p className="text-label text-[9px] text-ink-muted opacity-60">
                      CARE: {item.care}
                    </p>
                  </InViewReveal>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Bottom statement */}
      <section className="section-dark py-40 text-center">
        <div className="mx-auto max-w-screen-xl px-8 md:px-16">
          <InViewReveal>
            <p className="mb-8 text-label text-accent">THE FIXTURE LIBRARY</p>
          </InViewReveal>
          <InViewReveal delay={100}>
            <h2 className="mb-8 text-display text-[clamp(2rem,4.5vw,5rem)] leading-[1.05] text-bg-warm">
              Visit our studio to handle
              <br />
              <em>every fixture in person.</em>
            </h2>
          </InViewReveal>
          <InViewReveal delay={200}>
            <Link
              href="/contact"
              className="magnetic-btn inline-block border border-bg-warm/40 px-10 py-4 text-label tracking-widest text-bg-warm transition-all duration-500 hover:border-accent hover:bg-accent"
              data-cursor="open"
            >
              BOOK A STUDIO VISIT
            </Link>
          </InViewReveal>
        </div>
      </section>
    </div>
  );
}
