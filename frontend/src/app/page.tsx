import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";

// Code-split everything below the hero into its own chunk — keeps the
// initial bundle hydration-ready page needs to parse small, since none of
// this is needed for the first paint. Server rendering stays on (default
// `ssr: true`) so content and SEO are unaffected.
const AdvancedStatement = dynamic(() => import("@/components/sections/AdvancedStatement"));
const KitchenComparison = dynamic(() => import("@/components/sections/KitchenComparison"));
const BrandStatement = dynamic(() => import("@/components/sections/BrandStatement"));
const MaxStorageSection = dynamic(() => import("@/components/sections/MaxStorageSection"));
const GallerySection = dynamic(() => import("@/components/sections/GallerySection"));
const BrandsSection = dynamic(() => import("@/components/sections/BrandsSection"));
const ProcessSection = dynamic(() => import("@/components/sections/ProcessSection"));
const StandardCustomizationSection = dynamic(
  () => import("@/components/sections/StandardCustomizationSection")
);
const TransformationSlider = dynamic(() => import("@/components/sections/TransformationSlider"));
const ReviewsSection = dynamic(() => import("@/components/sections/ReviewsSection"));
const FaqSection = dynamic(() => import("@/components/sections/FaqSection"));
const FinalCTA = dynamic(() => import("@/components/sections/FinalCTA"));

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
