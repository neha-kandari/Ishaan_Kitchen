import { z } from "zod";
import type { Request, Response } from "express";
import { LeadModel } from "../models/Lead.js";
import { sendLeadNotification } from "../lib/mailer.js";

const createLeadSchema = z.object({
  kind: z.enum(["kitchen", "wardrobe"]),
  name: z.string().min(1).max(200),
  phone: z.string().min(1).max(30),
  siteAddress: z.string().min(1).max(1000),
  selections: z.record(z.unknown()),
  summary: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
  calculatedTotal: z.number().min(0),
});

export async function createLead(req: Request, res: Response): Promise<void> {
  const body = createLeadSchema.parse(req.body);
  const lead = await LeadModel.create(body);
  res.status(201).json({ id: lead._id });
  sendLeadNotification(lead).catch((error) => {
    console.error("Failed to send lead notification email:", error);
  });
}

export async function listLeads(_req: Request, res: Response): Promise<void> {
  const leads = await LeadModel.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json(leads);
}
