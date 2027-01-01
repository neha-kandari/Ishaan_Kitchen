import Image from "next/image";
import Link from "next/link";
import { cld } from "@/lib/cloudinary";

const links: { label: string; href: string }[] = [
  { label: "Home", href: "/" },
  { label: "Calculator", href: "/calculator" },
  { label: "About Us", href: "/about" },
  { label: "Fixtures", href: "/fixtures" },
  { label: "Contact", href: "/contact" },
];

// Real numbers, given directly by the business — not placeholders.
const phones = [
  { name: "S. K. Gupta", phone: "9999620205" },
  { name: "Priyanka Gupta", phone: "93122 67598" },
  { name: "Utkarsh Gupta", phone: "8287217160" },
];

const address = "BR-25, Sector 49, Basement 2, near Karma Hyundai, Noida, Uttar Pradesh 201304";
const addressMapUrl =
  "https://www.google.com/maps/place/Ishaan+Modular+Kitchen/@19.6922828,61.0418276,4z/data=!4m10!1m2!2m1!1sishaan+kitchen!3m6!1s0x390ce51c9a2fc6ff:0xb6644610bc3f49a3!8m2!3d28.5623359!4d77.3797586!15sCg5pc2hhYW4ga2l0Y2hlbloQIg5pc2hhYW4ga2l0Y2hlbpIBF2tpdGNoZW5fZnVybml0dXJlX3N0b3Jl4AEA!16s%2Fg%2F11fq8_kc03?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D";

const instagramUrl = "https://www.instagram.com/ishaankitchenand/";

function IconInstagram() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth={1.6} />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth={1.6} />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-20 md:px-16 md:pt-20 lg:px-24">
        <div className="mb-12 grid gap-12 border-b border-cream/10 pb-16 md:grid-cols-3 md:gap-16">
          <div>
            <Link
              href="/"
              data-cursor="open"
              className="mb-8 flex items-center gap-2.5"
            >
              <Image
                src={cld("/ishaanKitchenLogo.png")}
                alt="Ishaan Kitchen"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-contain"
              />
              <span className="flex flex-col gap-1">
                <span className="font-serif text-2xl italic leading-none tracking-[0.02em] text-cream">
                  Ishaan Kitchen
                </span>
                <span className="text-[7.5px] font-normal tracking-[0.28em] text-cream/35">
                  KITCHEN STUDIO
                </span>
              </span>
            </Link>
            <p className="max-w-[300px] text-[15px] leading-relaxed text-cream/45">
              Designing kitchens around
              <br />
              the way you live.
            </p>
          </div>

          <div>
            <p className="mb-5 text-[10px] font-normal tracking-[0.2em] text-cream/35">
              EXPLORE
            </p>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  data-cursor="open"
                  className="w-fit text-left text-sm text-cream/50 transition-colors hover:text-cream"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-5 text-[10px] font-normal tracking-[0.2em] text-cream/35">
              GET IN TOUCH
            </p>
            <a
              href={addressMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="block max-w-[260px] text-sm leading-relaxed text-cream/50 transition-colors hover:text-cream"
            >
              {address}
            </a>
            <div className="mt-5 flex flex-col gap-2">
              {phones.map((p) => (
                <a
                  key={p.phone}
                  href={`tel:+91${p.phone.replace(/\D/g, "")}`}
                  data-cursor="open"
                  className="text-sm text-cream/50 transition-colors hover:text-cream"
                >
                  {p.name} — {p.phone}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-6">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-cream/35 transition-colors hover:text-cream/60"
            >
              <IconInstagram />
              INSTAGRAM
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              href="https://www.xpanix.com/"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="text-[10px] tracking-[0.06em] text-cream transition-colors hover:text-cream/70"
            >
              Developed by Xpanix
            </a>
            <a
              href="tel:+918920944784"
              data-cursor="open"
              className="text-[10px] tracking-[0.06em] text-cream transition-colors hover:text-cream/70"
            >
              89209 44784
            </a>
          </div>

          <span className="text-[10px] tracking-[0.06em] text-cream/25">
            © {new Date().getFullYear()} ISHAAN KITCHEN STUDIO
          </span>
        </div>
      </div>
    </footer>
  );
}
