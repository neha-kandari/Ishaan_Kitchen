import { Schema, model } from "mongoose";
import type { Lead } from "../types/calculatorConfig.js";

const LeadSchema = new Schema(
  {
    kind: { type: String, enum: ["kitchen", "wardrobe"], required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    siteAddress: { type: String, required: true },
    selections: { type: Schema.Types.Mixed, required: true },
    summary: {
      type: [{ label: { type: String, required: true }, value: { type: String, required: true }, _id: false }],
      required: true,
    },
    calculatedTotal: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export type LeadDoc = Lead;

export const LeadModel = model<LeadDoc>("Lead", LeadSchema);
