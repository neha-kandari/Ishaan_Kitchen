import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InViewReveal from "@/components/InViewReveal";
import FixturesLive from "./FixturesLive";
import { unsplash } from "@/lib/images";

export const metadata: Metadata = {
  title: "Fixtures | Ishaan Kitchen",
  description:
    "Hardware, hinges and fittings — the fixtures that finish every Ishaan kitchen and wardrobe, specified down to the last detail.",
};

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
      <div className="mx-auto max-w-screen-xl px-8 pt-20 pb-12 md:px-16">
        <InViewReveal>
          <p className="max-w-[680px] text-body text-[18px] leading-[1.8] text-ink-muted">
            Hinges, channels, pull-outs and fittings are the last decisions
            made and the first things touched. Browse the actual hardware we
            specify — by category, for kitchens and wardrobes alike — and tap
            any piece for a closer look.
          </p>
        </InViewReveal>
      </div>

      {/* Fixture groups */}
      <FixturesLive />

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
