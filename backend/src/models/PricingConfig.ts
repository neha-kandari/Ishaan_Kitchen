import { Schema, model } from "mongoose";
import type { PricingConfig } from "../types/calculatorConfig.js";

const WoodOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    desc: { type: String, required: true },
    surchargePerSqft: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const FinishOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    desc: { type: String, required: true },
    ratePerSqft: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const FlatAddOnSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const RateOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    desc: { type: String, required: true },
    ratePerSqft: { type: Number, required: true, min: 0 },
    isDefault: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const InfoOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    desc: { type: String, required: true },
  },
  { _id: false }
);

const KitchenLayoutSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    sides: { type: [String], required: true },
  },
  { _id: false }
);

const HeightOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    multiplier: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const PricingConfigSchema = new Schema(
  {
    kind: { type: String, enum: ["kitchen", "wardrobe"], required: true, unique: true },

    // Kitchen-only
    layouts: { type: [KitchenLayoutSchema], default: undefined },
    heightOptions: { type: [HeightOptionSchema], default: undefined },
    drawerBrands: { type: [RateOptionSchema], default: undefined },
    tallUnitOptions: { type: [FlatAddOnSchema], default: undefined },
    hingeInfo: { type: InfoOptionSchema, default: undefined },
    extras: { type: [FlatAddOnSchema], default: undefined },

    // Wardrobe-only
    drawerChannelOptions: { type: [RateOptionSchema], default: undefined },
    openingOptions: { type: [InfoOptionSchema], default: undefined },
    accessories: { type: [FlatAddOnSchema], default: undefined },

    // Shared
    woodOptions: { type: [WoodOptionSchema], required: true },
    finishOptions: { type: [FinishOptionSchema], required: true },

    updatedBy: { type: String },
  },
  { timestamps: true }
);

export type PricingConfigDoc = PricingConfig & { updatedBy?: string };

export const PricingConfigModel = model<PricingConfigDoc>(
  "PricingConfig",
  PricingConfigSchema
);
