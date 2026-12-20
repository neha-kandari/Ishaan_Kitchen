/**
 * One-off, safely re-runnable seed: upserts the kitchen/wardrobe pricing
 * tables (transcribed directly from the client's spec PDF) and the shared
 * calculator settings (showroom contact info + disclaimer copy) into
 * MongoDB. Re-run any time via `npm run seed`.
 */
import "../src/config/env.js";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { PricingConfigModel } from "../src/models/PricingConfig.js";
import { CalculatorSettingsModel } from "../src/models/CalculatorSettings.js";
import type {
  KitchenPricingConfig,
  WardrobePricingConfig,
  CalculatorSettings,
} from "../src/types/calculatorConfig.js";

const kitchenConfig: KitchenPricingConfig = {
  kind: "kitchen",
  layouts: [
    { id: "straight", label: "Straight", sides: ["A"] },
    { id: "parallel", label: "Parallel", sides: ["A", "B"] },
    { id: "u-shape", label: "U-Shape", sides: ["A", "B", "C"] },
    { id: "l-shape", label: "L-Shape", sides: ["A", "B"] },
  ],
  heightOptions: [
    { id: "standard", label: "Standard Height (7 ft)", multiplier: 4.66 },
    { id: "roof", label: "Till Roof Height", multiplier: 6.66 },
  ],
  woodOptions: [
    {
      id: "hdhmr",
      label: "Action Tesa HDHMR",
      desc: "A dense, moisture-resistant high-density HMR board — stronger screw-holding and more water-resistant than standard plywood, a common premium core material for modular cabinets.",
      surchargePerSqft: 0,
    },
    {
      id: "boilo",
      label: "Action Tesa Boilo",
      desc: "A BOILO-grade (boiling water resistant) plywood, built to withstand prolonged moisture — used by default in the sink box regardless of the main wood selection.",
      surchargePerSqft: 300,
    },
    {
      id: "plywood",
      label: "Plywood",
      desc: "Cross-layered wood veneers bonded under pressure — a well-balanced, time-tested core material for cabinetry with good strength-to-weight and screw retention.",
      surchargePerSqft: 0,
    },
    {
      id: "greenply",
      label: "Optima Green Ply",
      desc: "A premium engineered plywood built for enhanced durability and moisture resistance, positioned as an upgrade over standard plywood.",
      surchargePerSqft: 300,
    },
  ],
  finishOptions: [
    {
      id: "laminate",
      label: "Laminate (1mm)",
      desc: "A durable, scratch- and heat-resistant decorative surface layer — the most popular, low-maintenance finish for everyday kitchens.",
      ratePerSqft: 2400,
    },
    {
      id: "acrylic",
      label: "Acrylic (1.5mm)",
      desc: "A high-gloss, mirror-like finish that adds depth and brightness to a kitchen — more reflective and premium-looking than laminate.",
      ratePerSqft: 2700,
    },
    {
      id: "membrane",
      label: "Membrane",
      desc: "A PVC foil finish vacuum-pressed onto MDF, giving a seamless, matte, wood-like texture with no visible grain lines.",
      ratePerSqft: 2800,
    },
    {
      id: "pu",
      label: "PU",
      desc: "A sprayed polyurethane coating finish — smooth, richly pigmented, and highly durable, considered the most premium shutter finish.",
      ratePerSqft: 3000,
    },
  ],
  drawerBrands: [
    {
      id: "inox",
      label: "Inox",
      desc: "Standard soft-close drawer channels — the default, included hardware brand.",
      ratePerSqft: 0,
      isDefault: true,
    },
    {
      id: "hettich",
      label: "Hettich",
      desc: "German-engineered soft-close drawer systems, known for smooth motion and long-term durability.",
      ratePerSqft: 100,
      isDefault: false,
    },
    {
      id: "blum",
      label: "Blum",
      desc: "Austrian premium drawer hardware — precision soft-close motion and a long manufacturer warranty.",
      ratePerSqft: 150,
      isDefault: false,
    },
    {
      id: "godrej",
      label: "Godrej",
      desc: "A trusted Indian hardware brand offering reliable, value-oriented drawer channels.",
      ratePerSqft: 50,
      isDefault: false,
    },
    {
      id: "hafele",
      label: "Hafele",
      desc: "German hardware brand known for a wide range of well-engineered soft-close drawer systems.",
      ratePerSqft: 100,
      isDefault: false,
    },
  ],
  tallUnitOptions: [
    {
      id: "pantry-machine",
      label: "Pantry Machine",
      amount: 30000,
    },
    {
      id: "internal-drawer-system",
      label: "Internal Drawer System",
      amount: 20000,
    },
    {
      id: "otg-microwave-unit",
      label: "OTG / Microwave Unit",
      amount: 5000,
    },
    {
      id: "crockery-unit",
      label: "Crockery Unit",
      amount: 5000,
    },
  ],
  hingeInfo: {
    id: "sensys",
    label: "Hettich Soft-Close (Sensys)",
    desc: "Made in Germany — the only hinge used across every kitchen, included as standard.",
  },
  extras: [
    { id: "rolling-shutter", label: "Rolling Shutter", amount: 20000 },
    { id: "magic-corner", label: "Magic Corner", amount: 16000 },
    { id: "uplifters", label: "Uplifters", amount: 20000 },
    { id: "bottle-pull-out", label: "Bottle Pull Out", amount: 0 },
    { id: "whicker-basket", label: "Whicker Basket", amount: 0 },
  ],
};

const wardrobeConfig: WardrobePricingConfig = {
  kind: "wardrobe",
  woodOptions: [
    {
      id: "hdhmr",
      label: "Action Tesa HDHMR",
      desc: "A dense, moisture-resistant high-density HMR board — stronger screw-holding and more water-resistant than standard plywood.",
      surchargePerSqft: 0,
    },
    {
      id: "boilo",
      label: "Action Tesa Boilo",
      desc: "A BOILO-grade (boiling water resistant) plywood, built to withstand prolonged moisture exposure.",
      surchargePerSqft: 300,
    },
    {
      id: "plywood",
      label: "Plywood",
      desc: "Cross-layered wood veneers bonded under pressure — a well-balanced, time-tested core material for cabinetry.",
      surchargePerSqft: 0,
    },
    {
      id: "greenply",
      label: "Optima Green Ply",
      desc: "A premium engineered plywood built for enhanced durability and moisture resistance.",
      surchargePerSqft: 300,
    },
  ],
  finishOptions: [
    {
      id: "laminate",
      label: "Laminate (1mm)",
      desc: "A durable, scratch-resistant decorative surface — the most popular, low-maintenance wardrobe finish.",
      ratePerSqft: 1800,
    },
    {
      id: "acrylic-glass",
      label: "Acrylic (1.5mm) / Glass with Alu Profile",
      desc: "A high-gloss acrylic shutter, or a glass shutter framed in an aluminium profile — both give a bright, modern look.",
      ratePerSqft: 2000,
    },
    {
      id: "membrane",
      label: "Membrane",
      desc: "A PVC foil finish vacuum-pressed onto MDF, giving a seamless, matte, wood-like texture.",
      ratePerSqft: 2100,
    },
    {
      id: "pu",
      label: "PU",
      desc: "A sprayed polyurethane coating finish — smooth, richly pigmented, and highly durable.",
      ratePerSqft: 2450,
    },
  ],
  drawerChannelOptions: [
    {
      id: "telescopic",
      label: "Hettich Telescopic Channels",
      desc: "Made in Germany — the default, included drawer channel.",
      ratePerSqft: 0,
      isDefault: true,
    },
    {
      id: "quadro",
      label: "Hettich Quadro Channels",
      desc: "Made in Germany — a premium soft-close upgrade over the standard telescopic channel.",
      ratePerSqft: 100,
      isDefault: false,
    },
  ],
  openingOptions: [
    {
      id: "openable",
      label: "Openable (Hettich Hinges)",
      desc: "Swing-open shutters on Hettich soft-close hinges.",
    },
    {
      id: "sliding",
      label: "Sliding",
      desc: "Sliding shutters — many track/profile options available, discussed during design.",
    },
  ],
  accessories: [
    { id: "organizer", label: "Organizer", amount: 15000 },
    { id: "hanger-pull-down", label: "Hanger Pull Down", amount: 15000 },
    { id: "shoe-tray", label: "Shoe Tray", amount: 15000 },
    { id: "glass-drawers", label: "Glass Drawers", amount: 4000 },
    { id: "whicker-drawer", label: "Whicker Drawer", amount: 15000 },
  ],
};

const calculatorSettings: CalculatorSettings = {
  showroomAddress: "Showroom address — add the real address in Site Settings.",
  showroomPhones: [
    { name: "S. K. Gupta", phone: "9999620205" },
    { name: "Priyanka Gupta", phone: "93122 67598" },
    { name: "Utkarsh Gupta", phone: "8287217160" },
  ],
  showroomImages: [],
  warrantyNote:
    "All hardware carries a manufacturer warranty of 8–10 years, depending on the type of hardware. Installation timelines depend on the final size and designs finalised.",
  inclusionsNote:
    "These prices include installation, transportation, under-cabinet/cabinet lighting, and GST.",
  kitchenExclusionsNote:
    "These prices do not include any appliances (hob, sink, chimney, OTG, microwave, etc.), countertop slab and tiles, or civil work. Guidance for every step will be provided by our team.",
  wardrobeExclusionsNote:
    "These prices do not include any civil work, if required. Guidance for every step will be provided by our team.",
};

async function seed() {
  await mongoose.connect(env.mongodbUri);
  console.log("[seed] connected to MongoDB");

  for (const config of [kitchenConfig, wardrobeConfig]) {
    await PricingConfigModel.findOneAndUpdate({ kind: config.kind }, config, {
      upsert: true,
      new: true,
    });
    console.log(`[seed] upserted ${config.kind} config`);
  }

  await CalculatorSettingsModel.findOneAndUpdate({}, calculatorSettings, {
    upsert: true,
    new: true,
  });
  console.log("[seed] upserted calculator settings");

  await mongoose.disconnect();
  console.log("[seed] done");
}

seed().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
