import { Fragment, useEffect, useState } from "react";
import { getLeads } from "../lib/api";
import type { Lead } from "../types";
import AdminLayout from "../components/AdminLayout";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function waLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}`;
}

const KIND_STYLES: Record<Lead["kind"], string> = {
  kitchen: "bg-accent/10 text-accent",
  wardrobe: "bg-stone/30 text-ink/80",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Lead["kind"]>("all");

  useEffect(() => {
    getLeads()
      .then(setLeads)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load leads"));
  }, []);

  const visibleLeads = leads?.filter((l) => filter === "all" || l.kind === filter) ?? null;

  return (
    <AdminLayout title="Leads" subtitle="Calculator Submissions">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!error && !leads && <p className="text-sm text-stone-text">Loading…</p>}

      {leads && leads.length === 0 && (
        <p className="text-sm text-stone-text">No calculator submissions yet.</p>
      )}

      {leads && leads.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            {(["all", "kitchen", "wardrobe"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  filter === k ? "bg-ink text-cream" : "bg-beige/40 text-ink/70 hover:bg-beige/60"
                }`}
              >
                {k === "all" ? `All (${leads.length})` : `${k} (${leads.filter((l) => l.kind === k).length})`}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-stone/40 bg-cream">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone/40 bg-beige/40 text-xs uppercase tracking-wide text-stone-text">
                <tr>
                  <th className="w-8 px-4 py-3" />
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Kind</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Site Address</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {visibleLeads!.map((lead) => {
                  const isOpen = expanded === lead._id;
                  return (
                    <Fragment key={lead._id}>
                      <tr
                        className="cursor-pointer border-b border-stone/20 last:border-0 hover:bg-beige/20"
                        onClick={() => setExpanded(isOpen ? null : lead._id)}
                      >
                        <td className="px-4 py-3 text-stone-text">
                          <span
                            className={`inline-block transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
                          >
                            ▸
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-ink/80">{formatDate(lead.createdAt)}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${KIND_STYLES[lead.kind]}`}
                          >
                            {lead.kind}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">{lead.name}</td>
                        <td className="px-4 py-3 text-ink/80">{lead.phone}</td>
                        <td className="max-w-[220px] truncate px-4 py-3 text-ink/80" title={lead.siteAddress}>
                          {lead.siteAddress}
                        </td>
                        <td className="px-4 py-3 text-right font-serif text-base text-ink">
                          ₹{Math.round(lead.calculatedTotal).toLocaleString("en-IN")}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-stone/20 bg-bg-warm">
                          <td colSpan={7} className="px-5 py-5">
                            <LeadDetail lead={lead} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function LeadDetail({ lead }: { lead: Lead }) {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink/70">
          <span className="font-medium text-ink">{lead.name}</span>
          <span>·</span>
          <span>{lead.siteAddress}</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={waLink(lead.phone)}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-ink px-3.5 py-2 text-xs font-medium tracking-wide text-cream transition-opacity hover:opacity-90"
          >
            Message on WhatsApp
          </a>
          <a
            href={`tel:${lead.phone}`}
            className="rounded-lg border border-stone/50 px-3.5 py-2 text-xs font-medium tracking-wide text-ink/80 transition-colors hover:bg-beige/40"
          >
            Call
          </a>
        </div>
      </div>

      <div className="rounded-xl border border-stone/30 bg-cream">
        <div className="flex items-center justify-between border-b border-stone/30 bg-beige/30 px-4 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-text">
            Selection Summary
          </p>
          <p className="font-serif text-lg text-ink">
            ₹{Math.round(lead.calculatedTotal).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
          {lead.summary.map((row, i) => (
            <div key={`${row.label}-${i}`} className="flex flex-col gap-0.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-stone-text/80">
                {row.label}
              </p>
              <p className="text-sm text-ink">{row.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowRaw((v) => !v)}
          className="text-xs font-medium text-stone-text underline-offset-2 hover:text-ink hover:underline"
        >
          {showRaw ? "Hide raw data" : "Show raw data"}
        </button>
        {showRaw && (
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-ink/5 px-3 py-2.5 font-mono text-xs text-ink/70">
            {JSON.stringify(lead.selections, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
