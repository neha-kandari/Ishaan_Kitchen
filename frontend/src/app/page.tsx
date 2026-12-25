import Hero from "@/components/sections/Hero";
import AdvancedStatement from "@/components/sections/AdvancedStatement";
import KitchenComparison from "@/components/sections/KitchenComparison";
import BrandStatement from "@/components/sections/BrandStatement";
import MaxStorageSection from "@/components/sections/MaxStorageSection";
import GallerySection from "@/components/sections/GallerySection";
import BrandsSection from "@/components/sections/BrandsSection";
import ProcessSection from "@/components/sections/ProcessSection";
import StandardCustomizationSection from "@/components/sections/StandardCustomizationSection";
import TransformationSlider from "@/components/sections/TransformationSlider";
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
      <StandardCustomizationSection />
      <TransformationSlider />
      <GallerySection />
      <BrandsSection />
      <ReviewsSection />
      <FaqSection />
      <FinalCTA />
    </>
  );
}
