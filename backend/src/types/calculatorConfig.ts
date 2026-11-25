export interface LayoutOption {
  id: string;
  label: string;
  bestFor: string;
  desc: string;
  walls: string[];
  defaults: { A: number; B: number };
}

export interface PackageOption {
  id: string;
  label: string;
  tier: string;
  sub: string;
  tagline: string;
  rate: number;
  features: string[];
  img: string;
  recommended: boolean;
}

export type CalculatorKind = "kitchen" | "wardrobe";

export interface CalculatorConfig {
  kind: CalculatorKind;
  eyebrow: string;
  layoutWord: string;
  layouts: LayoutOption[];
  packages: PackageOption[];
}
