import type { Metadata } from "next";
import { Suspense } from "react";
import CalculatorPageClient from "./CalculatorPageClient";

export const metadata: Metadata = {
  title: "Price Calculator | Ishaan Kitchen",
  description:
    "A guided, step-by-step estimate for your modular kitchen or wardrobe from Ishaan Kitchen — layout, measurements, materials, finish and hardware, down to a final price.",
};

export default function CalculatorPage() {
  return (
    <Suspense fallback={null}>
      <CalculatorPageClient />
    </Suspense>
  );
}
