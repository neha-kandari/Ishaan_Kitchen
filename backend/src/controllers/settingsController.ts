import { z } from "zod";
import type { Request, Response } from "express";
import { CalculatorSettingsModel } from "../models/CalculatorSettings.js";

const showroomPhoneSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
});

const settingsBodySchema = z.object({
  showroomAddress: z.string().min(1),
  showroomPhones: z.array(showroomPhoneSchema).min(1),
  showroomImages: z.array(z.string()),
  warrantyNote: z.string().min(1),
  inclusionsNote: z.string().min(1),
  kitchenExclusionsNote: z.string().min(1),
  wardrobeExclusionsNote: z.string().min(1),
});

export async function getSettings(_req: Request, res: Response): Promise<void> {
  const doc = await CalculatorSettingsModel.findOne().lean();
  if (!doc) {
    res.status(404).json({ error: "Calculator settings have not been seeded yet" });
    return;
  }
  res.json(doc);
}

export async function putSettings(req: Request, res: Response): Promise<void> {
  const body = settingsBodySchema.parse(req.body);

  const updated = await CalculatorSettingsModel.findOneAndUpdate(
    {},
    { ...body, updatedBy: req.admin?.sub },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  res.json(updated);
}
