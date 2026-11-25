import { Schema, model } from "mongoose";
import type { CalculatorConfig, CalculatorKind } from "../types/calculatorConfig.js";

const LayoutOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    bestFor: { type: String, required: true },
    desc: { type: String, required: true },
    walls: { type: [String], required: true },
    defaults: {
      A: { type: Number, required: true },
      B: { type: Number, required: true },
    },
  },
  { _id: false }
);

const PackageOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    tier: { type: String, required: true },
    sub: { type: String, required: true },
    tagline: { type: String, required: true },
    rate: { type: Number, required: true, min: 0 },
    features: { type: [String], required: true },
    img: { type: String, required: true },
    recommended: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const PricingConfigSchema = new Schema(
  {
    kind: { type: String, enum: ["kitchen", "wardrobe"], required: true, unique: true },
    eyebrow: { type: String, required: true },
    layoutWord: { type: String, required: true },
    layouts: { type: [LayoutOptionSchema], required: true },
    packages: { type: [PackageOptionSchema], required: true },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export interface PricingConfigDoc extends CalculatorConfig {
  kind: CalculatorKind;
  updatedBy?: string;
}

export const PricingConfigModel = model<PricingConfigDoc>(
  "PricingConfig",
  PricingConfigSchema
);
