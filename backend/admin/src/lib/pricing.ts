import type { KitchenPricingConfig, WardrobePricingConfig } from "../types";

/** Mirrors the exact formula in frontend/src/app/calculator/pricing.ts so
 * the admin's price preview matches what the public calculator will show. */

export interface KitchenAnswers {
  layoutId: string;
  measurements: { A: number; B: number; C: number };
  heightId: string;
  woodId: string;
  finishId: string;
  drawerBrandId: string;
  tallUnitIds: string[];
  extraIds: string[];
}

export interface KitchenBreakdown {
  sqft: number;
  shutterCost: number;
  woodSurcharge: number;
  drawerCost: number;
  tallUnitsCost: number;
  extrasCost: number;
  total: number;
}

export function calcKitchenTotal(
  config: KitchenPricingConfig,
  answers: KitchenAnswers
): KitchenBreakdown {
  const layout = config.layouts.find((l) => l.id === answers.layoutId) ?? config.layouts[0];
  const height =
    config.heightOptions.find((h) => h.id === answers.heightId) ?? config.heightOptions[0];
  const wood = config.woodOptions.find((w) => w.id === answers.woodId) ?? config.woodOptions[0];
  const finish =
    config.finishOptions.find((f) => f.id === answers.finishId) ?? config.finishOptions[0];
  const drawerBrand =
    config.drawerBrands.find((d) => d.id === answers.drawerBrandId) ??
    config.drawerBrands.find((d) => d.isDefault) ??
    config.drawerBrands[0];

  const rawRft = layout.sides.reduce((sum, side) => sum + (answers.measurements[side] || 0), 0);
  const sqft = rawRft * height.multiplier;

  const woodSurcharge = wood.surchargePerSqft * sqft;
  const shutterCost = finish.ratePerSqft * sqft;
  const drawerCost = drawerBrand.ratePerSqft * sqft;

  const tallUnitsCost = config.tallUnitOptions
    .filter((t) => answers.tallUnitIds.includes(t.id))
    .reduce((sum, t) => sum + t.amount, 0);

  const extrasCost = config.extras
    .filter((e) => answers.extraIds.includes(e.id))
    .reduce((sum, e) => sum + e.amount, 0);

  const total = shutterCost + woodSurcharge + drawerCost + tallUnitsCost + extrasCost;

  return { sqft, shutterCost, woodSurcharge, drawerCost, tallUnitsCost, extrasCost, total };
}

export interface WardrobeAnswers {
  width: number;
  height: number;
  woodId: string;
  finishId: string;
  drawerChannelId: string;
  accessoryIds: string[];
}

export interface WardrobeBreakdown {
  sqft: number;
  shutterCost: number;
  woodSurcharge: number;
  drawerChannelCost: number;
  accessoriesCost: number;
  total: number;
}

export function calcWardrobeTotal(
  config: WardrobePricingConfig,
  answers: WardrobeAnswers
): WardrobeBreakdown {
  const wood = config.woodOptions.find((w) => w.id === answers.woodId) ?? config.woodOptions[0];
  const finish =
    config.finishOptions.find((f) => f.id === answers.finishId) ?? config.finishOptions[0];
  const drawerChannel =
    config.drawerChannelOptions.find((d) => d.id === answers.drawerChannelId) ??
    config.drawerChannelOptions.find((d) => d.isDefault) ??
    config.drawerChannelOptions[0];

  const sqft = answers.width * answers.height;

  const woodSurcharge = wood.surchargePerSqft * sqft;
  const shutterCost = finish.ratePerSqft * sqft;
  const drawerChannelCost = drawerChannel.ratePerSqft * sqft;

  const accessoriesCost = config.accessories
    .filter((a) => answers.accessoryIds.includes(a.id))
    .reduce((sum, a) => sum + a.amount, 0);

  const total = shutterCost + woodSurcharge + drawerChannelCost + accessoriesCost;

  return { sqft, shutterCost, woodSurcharge, drawerChannelCost, accessoriesCost, total };
}

export function formatRupees(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}
