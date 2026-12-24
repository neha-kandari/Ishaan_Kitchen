"use client";

import { useEffect, useRef, useState } from "react";
import { whatsAppLink } from "@/lib/whatsapp";

/** Transition wrapper for one wizard step's content — keyed by step index so
 * it remounts (and re-plays its enter animation) on every step change.
 * Direction only affects which way the content slides in from. */
export function StepPanel({
  children,
  k,
  dir,
}: {
  children: React.ReactNode;
  k: number;
  dir: "f" | "b";
}) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setV(true), 40);
    return () => clearTimeout(t);
  }, [k]);
  return (
    <div
      className="transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        opacity: v ? 1 : 0,
        transform: v ? "none" : `translateX(${dir === "f" ? 32 : -32}px)`,
      }}
    >
      {children}
    </div>
  );
}

/** Floating-label text input — label rests inside the field until focused
 * or filled, then floats above it. No built-in numeric clamping; for ft
 * measurements use NumberPill instead. */
export function FloatInput({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
}: {
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.length > 0;
  return (
    <label className="group relative block border-0 border-b border-[#C8AD96] pb-3 pt-6 transition-colors focus-within:border-accent">
      <span
        className={`pointer-events-none absolute left-0 font-sans transition-all duration-200 ${
          lifted
            ? "top-0 text-[10px] font-normal tracking-[0.2em] text-accent"
            : "top-6 text-base text-[#8A8074]"
        }`}
      >
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={focused ? placeholder : ""}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full border-0 bg-transparent font-sans text-base text-[#1E0E06] outline-none md:text-lg"
      />
    </label>
  );
}

/** Pill-style numeric input for a single ft measurement (wall length,
 * width, height). Clamps to [min, max] on blur. */
export function NumberPill({
  label,
  value,
  onChange,
  min = 1,
  max = 40,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  // `null` means "not currently being edited" — display `value` straight
  // from the prop. While the field is focused, `draft` holds the in-progress
  // text so typing "1" then "2" isn't fought by a re-render snapping it back
  // to the last committed number.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const n = Number(draft);
    const clamped = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : value;
    setDraft(null);
    onChange(clamped);
  };

  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-sans text-[10px] font-normal tracking-[0.2em] text-accent">
        {label}
      </span>
      <div className="group flex cursor-text items-center gap-2.5 rounded-full border border-[#C8AD96] bg-cream px-5 py-3 transition-colors hover:border-accent focus-within:border-accent focus-within:bg-white">
        <input
          type="number"
          inputMode="decimal"
          value={draft ?? String(value)}
          onFocus={() => setDraft(String(value))}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          className="w-20 border-0 bg-transparent font-serif text-lg text-[#1E0E06] outline-none"
        />
        <span className="font-sans text-sm text-[#8A8074]">ft</span>
      </div>
    </label>
  );
}

/** rAF-driven animated counter. `format` defaults to a plain rupee string;
 * pass a custom formatter (e.g. lakhs) to override. */
export function PriceCount({
  target,
  format = (v) => `₹${Math.round(v).toLocaleString("en-IN")}`,
}: {
  target: number;
  format?: (v: number) => string;
}) {
  const [v, setV] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (prev.current === target) return;
    const s = prev.current;
    const d = target - s;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / 900, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setV(s + d * e);
      if (p < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return <>{format(v)}</>;
}

export interface SummaryRow {
  label: string;
  value: string;
}

/** Builds a wa.me deep link pre-filled with the customer's name and full
 * selection summary, so "Continue on WhatsApp" hands the showroom a
 * ready-to-read message instead of just a phone number. Shared by both
 * wizards so the message shape stays identical between kitchen & wardrobe.
 * Always goes to the site's single canonical WhatsApp number. */
export function buildWhatsAppLink({
  heading,
  name,
  phone,
  address,
  rows,
  totalLabel,
}: {
  heading: string;
  name: string;
  phone: string;
  address: string;
  rows: SummaryRow[];
  totalLabel: string;
}): string {
  const lines = [
    `Hi, I just used the ${heading} price calculator on your website.`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Address: ${address}`,
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    `Total estimate: ${totalLabel}`,
  ];
  return whatsAppLink(lines.join("\n"));
}

/** Dark summary card — a label/value row list, with an optional total
 * price footer. Used for both the "your selections so far" step and the
 * final result step. */
export function SummaryPanel({
  title,
  rows,
  total,
  note,
}: {
  title: string;
  rows: SummaryRow[];
  total?: number;
  note?: string;
}) {
  return (
    <div className="overflow-hidden rounded-sm bg-dark">
      <div className="bg-accent px-6 py-2">
        <p className="font-sans text-[10px] font-normal tracking-[0.25em] text-bg-warm">
          {title}
        </p>
      </div>
      <div className="px-6 py-5">
        {rows.map((r, i) => (
          <div
            key={`${r.label}-${i}`}
            className="flex items-start justify-between gap-4 border-b border-cream/[0.08] py-3 last:border-0"
          >
            <span className="font-sans text-[9px] font-normal tracking-[0.2em] text-[#C8AD96]">
              {r.label.toUpperCase()}
            </span>
            <span className="text-right font-sans text-sm text-cream/90">{r.value}</span>
          </div>
        ))}

        {typeof total === "number" && (
          <div className="mt-4 border-t border-cream/[0.1] pt-4">
            <p className="font-sans text-[9px] font-normal tracking-[0.2em] text-[#C8AD96]">TOTAL ESTIMATE</p>
            <p className="font-serif text-[32px] italic leading-tight text-bg-warm">
              <PriceCount target={total} />
            </p>
            {note && <p className="mt-2 font-sans text-[11px] leading-relaxed text-cream/45">{note}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Sticky bottom action bar — Back/Continue, fixed to the viewport so it's
 * always reachable regardless of step content length. */
export function BottomBar({
  onBack,
  onContinue,
  canContinue,
  continueLabel = "Continue",
  showBack = true,
}: {
  onBack: () => void;
  onContinue: () => void;
  canContinue: boolean;
  continueLabel?: string;
  showBack?: boolean;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#EDE8E0] bg-bg-warm shadow-[0_-4px_28px_rgba(0,0,0,0.08)]">
      <div className="mx-auto flex max-w-[980px] items-center justify-between gap-4 px-5 py-2.5 md:px-10">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-[10px] border border-[#C8AD96] bg-transparent px-[18px] py-[9px] font-sans text-[9.5px] tracking-[0.2em] text-accent transition-colors duration-[250ms] hover:border-accent"
          >
            ← BACK
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className={`flex flex-1 items-center justify-center gap-3 border-0 px-8 py-[10px] font-sans text-[9.5px] font-normal tracking-[0.22em] transition-colors duration-300 md:flex-none ${
            canContinue
              ? "cursor-pointer bg-[#1E0E06] text-bg-warm hover:bg-accent"
              : "cursor-not-allowed bg-[#C8C0B8] text-bg-warm"
          }`}
        >
          {continueLabel.toUpperCase()}
        </button>
      </div>
    </div>
  );
}

/** Selectable card — used for layout/wood/finish/drawer-brand single-pick
 * and tall-unit/extras/accessory multi-pick alike. `multi` swaps the round
 * radio indicator for a square checkbox indicator. */
export function OptionCard({
  selected,
  onClick,
  multi = false,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  multi?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-sm border-2 p-4 text-left transition-all duration-[320ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        selected
          ? "border-[#1E0E06] bg-[#1E0E06] shadow-[0_8px_40px_rgba(30,14,6,0.22)]"
          : "border-[#C8AD96] bg-bg-warm shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:border-accent hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
      }`}
    >
      <span
        className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center border-[1.5px] transition-all duration-[280ms] ${
          multi ? "rounded-[4px]" : "rounded-full"
        } ${selected ? "border-accent bg-accent" : "border-[#5C3820] bg-transparent"}`}
      >
        {selected && (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="#E8D9CA"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span className={selected ? "text-bg-warm" : "text-[#1E0E06]"}>{children}</span>
    </button>
  );
}

export function StepHeading({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <p className="mb-2.5 font-sans text-[9px] font-normal tracking-[0.28em] text-accent">
        {eyebrow}
      </p>
      <h1 className="font-serif font-normal leading-[0.98] tracking-[-0.03em] text-[#1E0E06] text-[clamp(1.8rem,3.6vw,3rem)]">
        {children}
      </h1>
    </div>
  );
}
