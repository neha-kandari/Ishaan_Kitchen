"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { calculatorSettingsFallback, type CalculatorSettings } from "./configs";

/** Same fetch-once-with-fallback pattern as useCalculatorConfigs — the
 * showroom address/phones/images and disclaimer copy shown on the final
 * step must never go blank just because the backend is briefly down. */
export function useCalculatorSettings() {
  const [settings, setSettings] = useState<CalculatorSettings>(calculatorSettingsFallback);

  useEffect(() => {
    let cancelled = false;

    apiFetch<CalculatorSettings>("/api/settings")
      .then((fetched) => {
        if (!cancelled) setSettings(fetched);
      })
      .catch((err) => {
        if (!cancelled) console.warn("[calculator] falling back to static settings:", err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
