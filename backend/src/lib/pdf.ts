import PDFDocument from "pdfkit";
import type { Lead } from "../types/calculatorConfig.js";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    amount
  );
}

/** Renders a lead's calculator selections + contact details as a one-page
 * PDF, for the email sent to the business on every enquiry submission. */
export function buildLeadPdf(lead: Lead): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 56 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const kindLabel = lead.kind === "kitchen" ? "Kitchen" : "Wardrobe";
    const ink = "#3c3324";
    const stone = "#57503f";

    doc.fontSize(20).fillColor(ink).text("Ishaan Kitchen", { continued: false });
    doc.fontSize(12).fillColor(stone).text(`${kindLabel} Price Calculator — Enquiry`);
    doc.moveDown(1.2);

    doc
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.width - doc.page.margins.right, doc.y)
      .strokeColor("#e2d9c9")
      .stroke();
    doc.moveDown(0.8);

    doc.fontSize(13).fillColor(ink).text("Contact Details");
    doc.moveDown(0.4);
    doc.fontSize(11).fillColor("#000000");
    const contactRows: [string, string][] = [
      ["Name", lead.name],
      ["Phone", lead.phone],
      ["Site Address", lead.siteAddress],
    ];
    for (const [label, value] of contactRows) {
      doc.fillColor(stone).text(label, { continued: true, width: 150 });
      doc.fillColor("#000000").text(`  ${value}`);
    }
    doc.moveDown(1);

    doc.fontSize(13).fillColor(ink).text("Selections");
    doc.moveDown(0.4);
    doc.fontSize(11);
    for (const row of lead.summary) {
      doc.fillColor(stone).text(row.label, { continued: true, width: 220 });
      doc.fillColor("#000000").text(`  ${row.value}`);
    }
    doc.moveDown(1);

    doc
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.width - doc.page.margins.right, doc.y)
      .strokeColor("#e2d9c9")
      .stroke();
    doc.moveDown(0.8);

    doc.fontSize(14).fillColor(ink).text(`Estimated Total: ${formatCurrency(lead.calculatedTotal)}`);

    doc.end();
  });
}
