import { z } from "zod";
import type { Request, Response } from "express";
import { PricingConfigModel } from "../models/PricingConfig.js";
import type { CalculatorKind } from "../types/calculatorConfig.js";

const KIND_PARAM = z.enum(["kitchen", "wardrobe"]);

const layoutOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  bestFor: z.string().min(1),
  desc: z.string().min(1),
  walls: z.array(z.string().min(1)).min(1),
  defaults: z.object({ A: z.number(), B: z.number() }),
});

const packageOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tier: z.string().min(1),
  sub: z.string().min(1),
  tagline: z.string().min(1),
  rate: z.number().positive(),
  features: z.array(z.string().min(1)).min(1),
  img: z.string().min(1),
  recommended: z.boolean(),
});

const calculatorConfigBodySchema = z.object({
  eyebrow: z.string().min(1),
  layoutWord: z.string().min(1),
  layouts: z.array(layoutOptionSchema).min(1),
  packages: z.array(packageOptionSchema).min(1),
});

function assertUniqueIds(items: { id: string }[], label: string) {
  const ids = items.map((i) => i.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(`${label} ids must be unique`);
  }
}

function assertExactlyOneRecommended(packages: { recommended: boolean }[]) {
  const count = packages.filter((p) => p.recommended).length;
  if (count !== 1) {
    throw new Error("Exactly one package must be marked recommended");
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
  const body = calculatorConfigBodySchema.parse(req.body);

  assertUniqueIds(body.layouts, "layout");
  assertUniqueIds(body.packages, "package");
  assertExactlyOneRecommended(body.packages);

  const updated = await PricingConfigModel.findOneAndUpdate(
    { kind },
    {
      kind,
      eyebrow: body.eyebrow,
      layoutWord: body.layoutWord,
      layouts: body.layouts,
      packages: body.packages,
      updatedBy: req.admin?.sub,
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.json(updated);
}
