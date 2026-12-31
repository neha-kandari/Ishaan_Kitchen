import { Resend } from "resend";
import type { Lead } from "../types/calculatorConfig.js";
import { buildLeadPdf } from "./pdf.js";

const LEAD_NOTIFICATION_EMAILS = (process.env.LEAD_NOTIFICATION_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

let resend: Resend | null = null;

function getResend(): Resend | null {
  if (resend) return resend;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  resend = new Resend(apiKey);
  return resend;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    amount
  );
}

export async function sendLeadNotification(lead: Lead): Promise<void> {
  const client = getResend();
  if (!client || LEAD_NOTIFICATION_EMAILS.length === 0) {
    console.warn("Lead email notification skipped: RESEND_API_KEY or LEAD_NOTIFICATION_EMAILS not configured.");
    return;
  }

  const kindLabel = lead.kind === "kitchen" ? "Kitchen" : "Wardrobe";
  const pdfBuffer = await buildLeadPdf(lead);
  const fileSlug = lead.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "enquiry";

  const { error } = await client.emails.send({
    from: process.env.RESEND_FROM ?? "Ishaan Kitchen <onboarding@resend.dev>",
    to: LEAD_NOTIFICATION_EMAILS,
    subject: `New ${kindLabel} Lead — ${lead.name} (${formatCurrency(lead.calculatedTotal)})`,
    html: `<p>New ${kindLabel} calculator enquiry from <strong>${escapeHtml(lead.name)}</strong> (${escapeHtml(
      lead.phone
    )}). Full details attached as PDF.</p>`,
    attachments: [
      {
        filename: `${kindLabel.toLowerCase()}-enquiry-${fileSlug}.pdf`,
        content: pdfBuffer,
      },
    ],
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}
