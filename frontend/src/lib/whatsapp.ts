// Single canonical WhatsApp contact for every redirect on the site — the
// calculator forms' "Continue on WhatsApp" handoff and the nav's "Book
// Consultation" CTA both point here, regardless of what the admin-editable
// showroom phone list (shown for display purposes in the Footer / calculator
// result) happens to contain.
const WHATSAPP_NUMBER = "8287217160";

export function whatsAppLink(message: string): string {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
