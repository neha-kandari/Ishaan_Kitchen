import Hero from "@/components/sections/Hero";
import AdvancedStatement from "@/components/sections/AdvancedStatement";
import KitchenComparison from "@/components/sections/KitchenComparison";
import BrandStatement from "@/components/sections/BrandStatement";
import MaxStorageSection from "@/components/sections/MaxStorageSection";
import Marquee from "@/components/sections/Marquee";
import NumbersSection from "@/components/sections/NumbersSection";
import GallerySection from "@/components/sections/GallerySection";
import ProcessSection from "@/components/sections/ProcessSection";
import ReviewsSection from "@/components/sections/ReviewsSection";
import FaqSection from "@/components/sections/FaqSection";
import FinalCTA from "@/components/sections/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <AdvancedStatement />
      <KitchenComparison />
      <BrandStatement />
      <MaxStorageSection />
      <ProcessSection />
      <Marquee />
      <NumbersSection />
      <GallerySection />
      <ReviewsSection />
      <FaqSection />
      <FinalCTA />
    </>
  );
}
