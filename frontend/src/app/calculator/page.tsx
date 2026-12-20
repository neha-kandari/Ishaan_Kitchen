import type { Metadata } from "next";
import { Suspense } from "react";
import CalculatorPageClient from "./CalculatorPageClient";

export const metadata: Metadata = {
  title: "Price Calculator | Arka Kitchen Studio",
  description:
    "A guided, step-by-step estimate for your Arka modular kitchen or wardrobe — layout, measurements, materials, finish and hardware, down to a final price.",
};

export default function CalculatorPage() {
  return (
    <Suspense fallback={null}>
      <CalculatorPageClient />
    </Suspense>
  );
}
