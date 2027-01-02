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
  // Awaited before responding, not fire-and-forget: this host's Node
  // process model does not reliably keep running work that's still in
  // flight after the HTTP response has already been sent, which was
  // silently dropping this email every time. The lead itself is already
  // saved, so a failed send here still returns success to the visitor.
  try {
    await sendLeadNotification(lead);
  } catch (error) {
    console.error("Failed to send lead notification email:", error);
  }
  res.status(201).json({ id: lead._id });
}

export async function listLeads(_req: Request, res: Response): Promise<void> {
  const leads = await LeadModel.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json(leads);
}
