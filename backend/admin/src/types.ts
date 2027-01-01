export interface WoodOption {
  id: string;
  label: string;
  desc: string;
  surchargePerSqft: number;
}

export interface FinishOption {
  id: string;
  label: string;
  desc: string;
  ratePerSqft: number;
}

export interface FlatAddOn {
  id: string;
  label: string;
  amount: number;
}

export interface RateOption {
  id: string;
  label: string;
  desc: string;
  ratePerSqft: number;
  isDefault: boolean;
}

export interface InfoOption {
  id: string;
  label: string;
  desc: string;
}

export interface KitchenLayout {
  id: string;
  label: string;
  sides: ("A" | "B" | "C")[];
}

export interface HeightOption {
  id: string;
  label: string;
  multiplier: number;
}

export interface KitchenPricingConfig {
  kind: "kitchen";
  layouts: KitchenLayout[];
  heightOptions: HeightOption[];
  woodOptions: WoodOption[];
  finishOptions: FinishOption[];
  drawerBrands: RateOption[];
  tallUnitOptions: FlatAddOn[];
  hingeInfo: InfoOption;
  extras: FlatAddOn[];
}

export interface WardrobePricingConfig {
  kind: "wardrobe";
  woodOptions: WoodOption[];
  finishOptions: FinishOption[];
  drawerChannelOptions: RateOption[];
  openingOptions: InfoOption[];
  accessories: FlatAddOn[];
}

export type CalculatorKind = "kitchen" | "wardrobe";

export type PricingConfig = KitchenPricingConfig | WardrobePricingConfig;

export interface ShowroomPhone {
  name: string;
  phone: string;
}

export interface CalculatorSettings {
  showroomAddress: string;
  showroomPhones: ShowroomPhone[];
  showroomImages: string[];
  warrantyNote: string;
  inclusionsNote: string;
  kitchenExclusionsNote: string;
  wardrobeExclusionsNote: string;
}

export interface LeadSummaryRow {
  label: string;
  value: string;
}

export interface Lead {
  _id: string;
  kind: CalculatorKind;
  name: string;
  phone: string;
  siteAddress: string;
  selections: Record<string, unknown>;
  summary: LeadSummaryRow[];
  calculatedTotal: number;
  createdAt: string;
}

export type GalleryKind = "kitchen" | "wardrobe" | "bathroom" | "tvpanel";

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
  order: number;
  archived: boolean;
}

export type FixtureKind = "kitchen" | "wardrobe";

export interface Fixture {
  id: string;
  src: string;
  alt: string;
  categorySlug: string;
  categoryLabel: string;
  categoryBlurb: string;
  categoryOrder: number;
  order: number;
  archived: boolean;
}
