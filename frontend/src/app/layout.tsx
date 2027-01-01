import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import PageTransition from "@/components/PageTransition";
import ScrollTriggerRefresh from "@/components/ScrollTriggerRefresh";
import ScrollToTopOnLoad from "@/components/ScrollToTopOnLoad";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Ishaan Kitchen | Thoughtfully Made",
  description:
    "Premium modular kitchens crafted around the way you live. Architectural design, natural materials and timeless craftsmanship.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} ${poppins.variable}`}>
      <head>
        {/* Hero section's video playback starts fetching from Cloudinary on
            mount; warming up the connection ahead of that request removes a
            full DNS+TLS round trip from the time-to-first-frame. */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink antialiased">
        <Preloader />
        <Cursor />
        <PageTransition />
        <ScrollTriggerRefresh />
        <ScrollToTopOnLoad />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
