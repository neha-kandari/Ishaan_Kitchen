import { Schema, model } from "mongoose";
import type { CalculatorSettings } from "../types/calculatorConfig.js";

const ShowroomPhoneSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { _id: false }
);

/** Singleton — there is only ever one document in this collection, found
 * via an empty filter and upserted on save. Not keyed by `kind`: it's
 * shared across both calculators' final step. */
const CalculatorSettingsSchema = new Schema(
  {
    showroomAddress: { type: String, required: true },
    showroomPhones: { type: [ShowroomPhoneSchema], required: true },
    showroomImages: { type: [String], default: [] },
    warrantyNote: { type: String, required: true },
    inclusionsNote: { type: String, required: true },
    kitchenExclusionsNote: { type: String, required: true },
    wardrobeExclusionsNote: { type: String, required: true },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export interface CalculatorSettingsDoc extends CalculatorSettings {
  updatedBy?: string;
}

export const CalculatorSettingsModel = model<CalculatorSettingsDoc>(
  "CalculatorSettings",
  CalculatorSettingsSchema
);
