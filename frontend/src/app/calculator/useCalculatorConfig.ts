"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { kitchenConfig, wardrobeConfig, type CalculatorConfig } from "./configs";

/** Fetches both calculator configs from the backend once per page load.
 * Renders the static fallback immediately (no loading flash); swaps in the
 * live, admin-editable pricing if the backend responds in time. If it
 * doesn't, stays on the fallback — the calculator must never break just
 * because the backend is briefly unreachable. */
export function useCalculatorConfigs() {
  const [kitchen, setKitchen] = useState<CalculatorConfig>(kitchenConfig);
  const [wardrobe, setWardrobe] = useState<CalculatorConfig>(wardrobeConfig);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;

    apiFetch<CalculatorConfig[]>("/api/pricing")
      .then((configs) => {
        if (cancelled) return;
        const kitchenFromApi = configs.find((c) => c.kind === "kitchen");
        const wardrobeFromApi = configs.find((c) => c.kind === "wardrobe");
        if (kitchenFromApi) setKitchen(kitchenFromApi);
        if (wardrobeFromApi) setWardrobe(wardrobeFromApi);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("[calculator] falling back to static pricing:", err);
        setUsingFallback(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { kitchen, wardrobe, usingFallback };
}
