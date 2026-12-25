import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InViewReveal from "@/components/InViewReveal";
import FixtureGallery, { type FixtureCategory } from "@/components/FixtureGallery";
import { unsplash } from "@/lib/images";
import { cld } from "@/lib/cloudinary";

export const metadata: Metadata = {
  title: "Fixtures | Arka Kitchen Studio",
  description:
    "Hardware, hinges and fittings — the fixtures that finish every Ishaan kitchen and wardrobe, specified down to the last detail.",
};

function fx(type: "kitchen" | "wardrobe", category: string, file: string) {
  return cld(`/fixtures/${type}/${category}/${file}`);
}

const kitchenFixtures: FixtureCategory[] = [
  {
    slug: "pantry-systems",
    label: "Pantry Systems",
    blurb: "Tall-unit pull-out pantries that bring every shelf within reach.",
    images: [
      { src: fx("kitchen", "pantry-systems", "LEGRABOX-SPACE-TOWER__72000.webp"), alt: "Tall pantry pull-out system" },
      { src: fx("kitchen", "pantry-systems", "Untitleddesign_4_8da836f4-3d8c-4aa8-9e0d-6237ba658082.jpg.webp"), alt: "Pantry storage tower detail" },
      { src: fx("kitchen", "pantry-systems", "product.jpeg"), alt: "Pantry pull-out basket system" },
    ],
  },
  {
    slug: "bottle-pull-out",
    label: "Bottle Pull-Out",
    blurb: "Slim pull-out racks built into base units for bottles and jars.",
    images: [
      { src: fx("kitchen", "bottle-pull-out", "BOX1890_AA_FOT_FO_BAU_-SALL_-APR6I_-V1_16-9.jpg"), alt: "Base unit bottle pull-out" },
      { src: fx("kitchen", "bottle-pull-out", "ChatGPT-Image-May-29-2026-11_14_05-AM-1000x1000.png"), alt: "Bottle pull-out rack rendering" },
      { src: fx("kitchen", "bottle-pull-out", "hettich-bottle-pullout-sizes-bangalore.jpg.webp"), alt: "Bottle pull-out size options" },
    ],
  },
  {
    slug: "corner-system",
    label: "Corner Systems",
    blurb: "Carousel and swing-out units that reclaim blind corner space.",
    images: [
      { src: fx("kitchen", "corner-system", "388364389magic-corner-kitchen-designs-for-your-home.jpg"), alt: "Magic corner kitchen unit" },
      { src: fx("kitchen", "corner-system", "Blum-space-corner-f.i.webp"), alt: "Space corner pull-out system" },
      { src: fx("kitchen", "corner-system", "Untitleddesign_3_599940f8-c503-4aa8-abcf-8bc8182b3036.jpg.webp"), alt: "Corner carousel unit detail" },
      { src: fx("kitchen", "corner-system", "corner-cabinet-pull-out-system-smart-kitchen-storage-modern-kidney-shaped-shelves-maximizing-space-accessibility-421021022.jpg.webp"), alt: "Kidney-shaped corner shelves" },
    ],
  },
  {
    slug: "handle-profile",
    label: "Handle Profiles",
    blurb: "Gola and edge-pull profiles for a seamless, handle-free face.",
    images: [
      { src: fx("kitchen", "handle-profile", "aluminum-handles-500x500.png.webp"), alt: "Aluminium handle profile" },
      { src: fx("kitchen", "handle-profile", "blogimage148443196zinc-alloy.jpg"), alt: "Zinc alloy handle" },
      { src: fx("kitchen", "handle-profile", "horizontal-gola-profile-7.webp"), alt: "Horizontal gola profile" },
      { src: fx("kitchen", "handle-profile", "modular-kitchen-profile-handle.jpg"), alt: "Modular kitchen profile handle" },
    ],
  },
  {
    slug: "hinges",
    label: "Hinges",
    blurb: "Soft-close hinges engineered for a quiet, controlled action.",
    images: [
      { src: fx("kitchen", "hinges", "51xIaYY54ZL.jpg"), alt: "Soft-close cabinet hinge" },
      { src: fx("kitchen", "hinges", "9243043.jpg.webp"), alt: "Concealed cabinet hinge" },
      { src: fx("kitchen", "hinges", "hettich-sensys-8657i-hinge-wide-angle-165-degree-soft-close-2222369780-o9cxjk1j.jpg.avif"), alt: "Wide-angle 165-degree soft-close hinge" },
    ],
  },
  {
    slug: "kitchen-drawers",
    label: "Drawer Systems",
    blurb: "Full-extension drawer systems with a soft-close glide.",
    images: [
      { src: fx("kitchen", "kitchen-drawers", "1200Wx1200H-Atira-FA144-RE-ath-shop.png.jpeg"), alt: "Full-extension drawer system" },
      { src: fx("kitchen", "kitchen-drawers", "61uZZ4uE2tL._AC_UF1000,1000_QL80_.jpg"), alt: "Soft-close drawer channel" },
      { src: fx("kitchen", "kitchen-drawers", "ME18652764_AA_FOT_FO_BAU_-SALL_-AMC_-V1_4-3.jpg"), alt: "Deep drawer box system" },
    ],
  },
  {
    slug: "rolling-shutter",
    label: "Rolling Shutters",
    blurb: "Tambour shutters that conceal appliances without swinging doors.",
    images: [
      { src: fx("kitchen", "rolling-shutter", "41Mkaj5UxOL._AC_UF894,1000_QL80_.jpg"), alt: "Tambour rolling shutter unit" },
      { src: fx("kitchen", "rolling-shutter", "75.png"), alt: "Rolling shutter cabinet detail" },
      { src: fx("kitchen", "rolling-shutter", "76.png"), alt: "Rolling shutter mechanism" },
      { src: fx("kitchen", "rolling-shutter", "Gemini_Generated_Image_csxm7ccsxm7ccsxm_7_11zon.jpg"), alt: "Appliance garage with rolling shutter" },
    ],
  },
  {
    slug: "uplifters",
    label: "Uplifter Systems",
    blurb: "Lift-up mechanisms for wall units that open with a single hand.",
    images: [
      { src: fx("kitchen", "uplifters", "51bN3VgYmEL._AC_UF350,350_QL80_.jpg"), alt: "Wall unit lift-up mechanism" },
      { src: fx("kitchen", "uplifters", "blum_kla0476_aa_fot_fo_bau_-sall_-aof4_-v1_3-2.jpg"), alt: "Lift-up fitting, folding arm" },
      { src: fx("kitchen", "uplifters", "blum_kla0496_aa_fot_fo_bau_-sall_-aof4_-v1_4-3.jpg"), alt: "Lift-up fitting detail" },
      { src: fx("kitchen", "uplifters", "blum_kla0596_aa_fot_fo_bau_-sall_-al_-v1_3-2.jpg"), alt: "Aventos lift system" },
      { src: fx("kitchen", "uplifters", "blum_kla0645_aa_fot_fo_bau_-sall_-al_-v1_4-3.jpg"), alt: "Aventos lift system, wide" },
      { src: fx("kitchen", "uplifters", "me59769959_aa_fot_fo_bau_-sall_-amc_-v1_4-3.jpg"), alt: "Wall cabinet uplifter in use" },
    ],
  },
  {
    slug: "others",
    label: "Specialty Fittings",
    blurb: "Cutlery trays, waste bins and small fittings that round out a kitchen.",
    images: [
      { src: fx("kitchen", "others", "1-wicker-basket-for-modular-kitchen-pull-out-basket-for-onion-original-imagx8pvqhb2fsby.jpeg.webp"), alt: "Wicker pull-out basket" },
      { src: fx("kitchen", "others", "41jISgm7UQL.jpg"), alt: "Kitchen cutlery organiser" },
      { src: fx("kitchen", "others", "610LN+5HhJL._AC_UF894,1000_QL80_.jpg"), alt: "Pull-out waste bin system" },
      { src: fx("kitchen", "others", "HT_920616100_1a.webp"), alt: "Kitchen fitting accessory" },
      { src: fx("kitchen", "others", "Kitchen-Pulldown-System-Glass-01.jpg"), alt: "Pull-down glass cabinet system" },
      { src: fx("kitchen", "others", "dbr-dustbin-22l.jpg"), alt: "Built-in dustbin unit" },
      { src: fx("kitchen", "others", "kitchen-cutlery-tray.JPG"), alt: "Cutlery tray insert" },
    ],
  },
];

const wardrobeFixtures: FixtureCategory[] = [
  {
    slug: "hardware",
    label: "Hardware & Channels",
    blurb: "Telescopic channels and running gear built for daily use.",
    images: [
      { src: fx("wardrobe", "hardware", "3_Hettich_Quadro_channel_v6_shots_1673ba96-43b4-40b0-9377-92606cff8b9f.webp"), alt: "Telescopic drawer channel" },
      { src: fx("wardrobe", "hardware", "51xIaYY54ZL.jpg"), alt: "Soft-close wardrobe hinge" },
      { src: fx("wardrobe", "hardware", "hettich-ka-4532-german-telescopic-channel-soft-close-35kg-zinc.jpg.webp"), alt: "German telescopic soft-close channel" },
    ],
  },
  {
    slug: "sliding-fittings",
    label: "Sliding Door Fittings",
    blurb: "Soft-close sliding door systems for space-efficient wardrobes.",
    images: [
      { src: fx("wardrobe", "sliding-fittings", "800x800.webp"), alt: "Sliding wardrobe door fitting" },
      { src: fx("wardrobe", "sliding-fittings", "Aristo-Crystal-CRL-5.jpeg"), alt: "Crystal sliding door system" },
      { src: fx("wardrobe", "sliding-fittings", "Topline-L-3Door.jpg"), alt: "Three-door sliding wardrobe track" },
      { src: fx("wardrobe", "sliding-fittings", "custom-wardrobe-design-bangalore.jpg"), alt: "Custom sliding wardrobe design" },
      { src: fx("wardrobe", "sliding-fittings", "hettich-double-door-sliding-fitting-500x500.jpg.webp"), alt: "Double-door sliding fitting" },
      { src: fx("wardrobe", "sliding-fittings", "product-jpeg-250x250.jpg.webp"), alt: "Sliding door fitting hardware" },
    ],
  },
  {
    slug: "wardrobe-accessories",
    label: "Wardrobe Accessories",
    blurb: "Pull-out racks, lifts and baskets that organise every shelf.",
    images: [
      { src: fx("wardrobe", "wardrobe-accessories", "14.jpg"), alt: "Wardrobe organiser accessory" },
      { src: fx("wardrobe", "wardrobe-accessories", "500mm-hettich-9339723-clothes-holder.jpg"), alt: "Pull-out clothes holder" },
      { src: fx("wardrobe", "wardrobe-accessories", "9339663.jpg.webp"), alt: "Wardrobe pull-out accessory" },
      { src: fx("wardrobe", "wardrobe-accessories", "9352795-Conero-Kleiderlift-Milieu-shop.jpg"), alt: "Clothes lift mechanism" },
      { src: fx("wardrobe", "wardrobe-accessories", "Decoration-shelf-1.jpg"), alt: "Wardrobe decoration shelf" },
      { src: fx("wardrobe", "wardrobe-accessories", "Leather-side-basket-1.jpg"), alt: "Leather-finish side basket" },
      { src: fx("wardrobe", "wardrobe-accessories", "Trouser-Rack-1.jpg"), alt: "Pull-out trouser rack" },
      { src: fx("wardrobe", "wardrobe-accessories", "Untitled_design_9a5fcb5e-d8bc-4396-898a-193f5352e03a.jpg.webp"), alt: "Wardrobe accessory detail" },
      { src: fx("wardrobe", "wardrobe-accessories", "dp-img-1.JPG"), alt: "Wardrobe accessory fitting" },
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
      <FixtureGallery kitchen={kitchenFixtures} wardrobe={wardrobeFixtures} />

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
