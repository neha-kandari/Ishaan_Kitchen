import { z } from "zod";
import type { Request, Response } from "express";
import { PricingConfigModel } from "../models/PricingConfig.js";
import type { CalculatorKind } from "../types/calculatorConfig.js";

const KIND_PARAM = z.enum(["kitchen", "wardrobe"]);

const woodOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  desc: z.string().min(1),
  surchargePerSqft: z.number().min(0),
});

const finishOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  desc: z.string().min(1),
  ratePerSqft: z.number().min(0),
});

const flatAddOnSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  amount: z.number().min(0),
});

const rateOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  desc: z.string().min(1),
  ratePerSqft: z.number().min(0),
  isDefault: z.boolean(),
});

const infoOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  desc: z.string().min(1),
});

const kitchenLayoutSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sides: z.array(z.enum(["A", "B", "C"])).min(1),
});

const heightOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  multiplier: z.number().positive(),
});

const kitchenBodySchema = z.object({
  layouts: z.array(kitchenLayoutSchema).min(1),
  heightOptions: z.array(heightOptionSchema).min(1),
  woodOptions: z.array(woodOptionSchema).min(1),
  finishOptions: z.array(finishOptionSchema).min(1),
  drawerBrands: z.array(rateOptionSchema).min(1),
  tallUnitOptions: z.array(flatAddOnSchema),
  hingeInfo: infoOptionSchema,
  extras: z.array(flatAddOnSchema),
});

const wardrobeBodySchema = z.object({
  woodOptions: z.array(woodOptionSchema).min(1),
  finishOptions: z.array(finishOptionSchema).min(1),
  drawerChannelOptions: z.array(rateOptionSchema).min(1),
  openingOptions: z.array(infoOptionSchema).min(1),
  accessories: z.array(flatAddOnSchema),
});

function assertUniqueIds(items: { id: string }[], label: string) {
  const ids = items.map((i) => i.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(`${label} ids must be unique`);
  }
}

function assertExactlyOneDefault(items: { isDefault: boolean }[], label: string) {
  const count = items.filter((i) => i.isDefault).length;
  if (count !== 1) {
    throw new Error(`Exactly one ${label} must be marked default`);
  }
}

export async function getAllPricing(_req: Request, res: Response): Promise<void> {
  const docs = await PricingConfigModel.find().lean();
  res.json(docs);
}

export async function getPricingByKind(req: Request, res: Response): Promise<void> {
  const kind = KIND_PARAM.parse(req.params.kind) as CalculatorKind;
  const doc = await PricingConfigModel.findOne({ kind }).lean();
  if (!doc) {
    res.status(404).json({ error: `No pricing config seeded for kind "${kind}"` });
    return;
  }
  res.json(doc);
}

export async function putPricingByKind(req: Request, res: Response): Promise<void> {
  const kind = KIND_PARAM.parse(req.params.kind) as CalculatorKind;

  if (kind === "kitchen") {
    const body = kitchenBodySchema.parse(req.body);
    assertUniqueIds(body.layouts, "layout");
    assertUniqueIds(body.woodOptions, "wood option");
    assertUniqueIds(body.finishOptions, "finish option");
    assertUniqueIds(body.drawerBrands, "drawer brand");
    assertUniqueIds(body.tallUnitOptions, "tall unit option");
    assertUniqueIds(body.extras, "extra");
    assertExactlyOneDefault(body.drawerBrands, "drawer brand");

    const updated = await PricingConfigModel.findOneAndUpdate(
      { kind },
      { kind, ...body, updatedBy: req.admin?.sub },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    res.json(updated);
    return;
  }

  const body = wardrobeBodySchema.parse(req.body);
  assertUniqueIds(body.woodOptions, "wood option");
  assertUniqueIds(body.finishOptions, "finish option");
  assertUniqueIds(body.drawerChannelOptions, "drawer channel option");
  assertUniqueIds(body.openingOptions, "opening option");
  assertUniqueIds(body.accessories, "accessory");
  assertExactlyOneDefault(body.drawerChannelOptions, "drawer channel option");

  const updated = await PricingConfigModel.findOneAndUpdate(
    { kind },
    { kind, ...body, updatedBy: req.admin?.sub },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  res.json(updated);
}
