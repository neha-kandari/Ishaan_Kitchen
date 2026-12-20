"use client";

import { useSearchParams } from "next/navigation";
import KitchenWizard from "./KitchenWizard";
import WardrobeWizard from "./WardrobeWizard";
import { useCalculatorConfigs } from "./useCalculatorConfig";

export default function CalculatorPageClient() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("type") === "wardrobe" ? "wardrobe" : "kitchen";
  const { kitchen, wardrobe } = useCalculatorConfigs();

  if (mode === "wardrobe") {
    return <WardrobeWizard key="wardrobe" config={wardrobe} />;
  }
  return <KitchenWizard key="kitchen" config={kitchen} />;
}
