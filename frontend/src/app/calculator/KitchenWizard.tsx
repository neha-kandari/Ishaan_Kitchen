"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import type { KitchenPricingConfig } from "./configs";
import { calcKitchenTotal, formatRupees, type KitchenAnswers } from "./pricing";
import LayoutDiagram from "./LayoutDiagram";
import {
  StepPanel,
  StepHeading,
  BottomBar,
  OptionCard,
  NumberPill,
  FloatInput,
  SummaryPanel,
  buildWhatsAppLink,
  type SummaryRow,
} from "./wizard-ui";

export default function KitchenWizard({
  config,
}: {
  config: KitchenPricingConfig;
}) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"f" | "b">("f");

  const [layoutId, setLayoutId] = useState(config.layouts[0].id);
  const [measurements, setMeasurements] = useState({ A: 10, B: 8, C: 8 });
  const [heightId, setHeightId] = useState(config.heightOptions[0].id);
  const [woodId, setWoodId] = useState(config.woodOptions[0].id);
  const [finishId, setFinishId] = useState(config.finishOptions[0].id);
  const [drawerBrandId, setDrawerBrandId] = useState(
    config.drawerBrands.find((d) => d.isDefault)?.id ?? config.drawerBrands[0].id
  );
  const [tallUnitIds, setTallUnitIds] = useState<string[]>([]);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  const layout = config.layouts.find((l) => l.id === layoutId)!;
  const height = config.heightOptions.find((h) => h.id === heightId)!;
  const wood = config.woodOptions.find((w) => w.id === woodId)!;
  const finish = config.finishOptions.find((f) => f.id === finishId)!;
  const drawerBrand = config.drawerBrands.find((d) => d.id === drawerBrandId)!;

  const answers: KitchenAnswers = {
    layoutId,
    measurements,
    heightId,
    woodId,
    finishId,
    drawerBrandId,
    tallUnitIds,
    extraIds,
  };
  const breakdown = calcKitchenTotal(config, answers);

  const go = (n: number) => {
    setDir(n > step ? "f" : "b");
    setStep(n);
  };

  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const canGo = [
    true, // layout
    layout.sides.every((s) => measurements[s] > 0), // measurements
    true, // height
    true, // wood
    true, // finish
    true, // hardware
    true, // summary
    Boolean(form.name.trim() && form.phone.trim() && form.address.trim()), // contact
  ][step];

  const submitLead = () => {
    apiPost("/api/leads", {
      kind: "kitchen",
      name: form.name,
      phone: form.phone,
      siteAddress: form.address,
      selections: { ...answers, layoutLabel: layout.label, heightLabel: height.label },
      summary: summaryRows,
      calculatedTotal: breakdown.total,
    }).catch((err) => {
      // Non-fatal — the WhatsApp handoff must not depend on the lead save
      // succeeding (e.g. backend briefly unreachable).
      console.warn("[calculator] failed to save lead:", err);
    });
  };

  const onContinue = () => {
    if (!canGo) return;
    if (step === 7) {
      submitLead();
      const link = buildWhatsAppLink({
        heading: "kitchen",
        name: form.name,
        rows: summaryRows,
        totalLabel: formatRupees(breakdown.total),
      });
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }
    go(step + 1);
  };

  const summaryRows: SummaryRow[] = [
    { label: "Layout", value: layout.label },
    ...layout.sides.map((s) => ({ label: `Wall ${s}`, value: `${measurements[s]} ft` })),
    { label: "Ceiling height", value: height.label },
    { label: "Sqft", value: `${breakdown.sqft.toFixed(1)} sqft` },
    { label: "Wood", value: wood.label },
    { label: "Finish", value: finish.label },
    { label: "Drawer brand", value: drawerBrand.label },
    { label: "Hinges", value: config.hingeInfo.label },
    {
      label: "Tall units",
      value:
        config.tallUnitOptions
          .filter((t) => tallUnitIds.includes(t.id))
          .map((t) => t.label)
          .join(", ") || "None",
    },
    {
      label: "Extras",
      value:
        config.extras
          .filter((e) => extraIds.includes(e.id))
          .map((e) => e.label)
          .join(", ") || "None",
    },
  ];

  return (
    <div className="min-h-screen bg-cream pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-[980px] px-5 md:px-10">
        <StepPanel key={step} k={step} dir={dir}>
          {step === 0 && (
            <div>
              <StepHeading eyebrow="STEP 1 — LAYOUT">
                What’s your kitchen’s <em className="font-medium">layout?</em>
              </StepHeading>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.layouts.map((l) => (
                  <OptionCard key={l.id} selected={l.id === layoutId} onClick={() => setLayoutId(l.id)}>
                    <div className="mb-3 h-20 w-full">
                      <LayoutDiagram id={l.id} dark={l.id === layoutId} />
                    </div>
                    <p className="font-serif text-base">{l.label}</p>
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <StepHeading eyebrow="STEP 2 — MEASUREMENTS">
                Enter each <em className="font-medium">wall length</em>, in feet.
              </StepHeading>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="h-56 rounded-sm border border-[#EDE8E0] bg-bg-warm p-4">
                  <LayoutDiagram id={layoutId} dims={measurements} />
                </div>
                <div className="flex flex-col gap-5">
                  {layout.sides.map((s) => (
                    <NumberPill
                      key={s}
                      label={`Wall ${s}`}
                      value={measurements[s]}
                      onChange={(v) => setMeasurements((m) => ({ ...m, [s]: v }))}
                    />
                  ))}
                  <p className="font-sans text-xs leading-relaxed text-stone-text">
                    If a corner is shared between two walls and you’ve measured it
                    into both lengths, subtract about 2 ft from one side so it
                    isn’t counted twice.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <StepHeading eyebrow="STEP 3 — CEILING HEIGHT">
                How tall should the <em className="font-medium">cabinets</em> run?
              </StepHeading>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.heightOptions.map((h) => (
                  <OptionCard key={h.id} selected={h.id === heightId} onClick={() => setHeightId(h.id)}>
                    <p className="font-serif text-base">{h.label}</p>
                    <p className="mt-1 font-sans text-xs text-[#8A8074]">×{h.multiplier} per running ft</p>
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <StepHeading eyebrow="STEP 4 — WOOD">
                Choose the <em className="font-medium">wood</em> for your kitchen.
              </StepHeading>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.woodOptions.map((w) => (
                  <OptionCard key={w.id} selected={w.id === woodId} onClick={() => setWoodId(w.id)}>
                    <p className="font-serif text-base">{w.label}</p>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-[#8A8074]">{w.desc}</p>
                    {w.surchargePerSqft > 0 && (
                      <p className="mt-2 font-sans text-[11px] font-normal text-accent">
                        +₹{w.surchargePerSqft}/sqft
                      </p>
                    )}
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <StepHeading eyebrow="STEP 5 — SHUTTER FINISH">
                Pick a <em className="font-medium">shutter finish.</em>
              </StepHeading>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.finishOptions.map((f) => (
                  <OptionCard key={f.id} selected={f.id === finishId} onClick={() => setFinishId(f.id)}>
                    <p className="font-serif text-base">{f.label}</p>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-[#8A8074]">{f.desc}</p>
                    <p className="mt-2 font-sans text-[11px] font-normal text-accent">
                      ₹{f.ratePerSqft}/sqft
                    </p>
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="flex flex-col gap-10">
              <div>
                <StepHeading eyebrow="STEP 6 — HARDWARE">
                  Choose your <em className="font-medium">drawer brand.</em>
                </StepHeading>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.drawerBrands.map((d) => (
                    <OptionCard
                      key={d.id}
                      selected={d.id === drawerBrandId}
                      onClick={() => setDrawerBrandId(d.id)}
                    >
                      <p className="font-serif text-base">{d.label}</p>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-[#8A8074]">{d.desc}</p>
                      <p className="mt-2 font-sans text-[11px] font-normal text-accent">
                        {d.ratePerSqft > 0 ? `+₹${d.ratePerSqft}/sqft` : "Included"}
                      </p>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-4 font-serif text-xl font-light text-ink">Tall units</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.tallUnitOptions.map((t) => (
                    <OptionCard
                      key={t.id}
                      multi
                      selected={tallUnitIds.includes(t.id)}
                      onClick={() => toggle(tallUnitIds, setTallUnitIds, t.id)}
                    >
                      <p className="font-serif text-base">{t.label}</p>
                      <p className="mt-1 font-sans text-[11px] font-normal text-accent">
                        +{formatRupees(t.amount)}
                      </p>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-[#EDE8E0] bg-bg-warm p-4">
                <p className="font-sans text-[10px] font-normal tracking-[0.2em] text-accent">
                  HINGES
                </p>
                <p className="mt-1 font-serif text-base text-ink">{config.hingeInfo.label}</p>
                <p className="mt-1 font-sans text-xs text-[#8A8074]">{config.hingeInfo.desc}</p>
              </div>

              <div>
                <p className="mb-4 font-serif text-xl font-light text-ink">Extras</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.extras.map((e) => (
                    <OptionCard
                      key={e.id}
                      multi
                      selected={extraIds.includes(e.id)}
                      onClick={() => toggle(extraIds, setExtraIds, e.id)}
                    >
                      <p className="font-serif text-base">{e.label}</p>
                      <p className="mt-1 font-sans text-[11px] font-normal text-accent">
                        {e.amount > 0 ? `+${formatRupees(e.amount)}` : "Included"}
                      </p>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <p className="font-sans text-xs leading-relaxed text-stone-text">
                All hardware carries a manufacturer warranty of 8–10 years,
                depending on the type of hardware. Installation depends on the
                final size and designs finalised.
              </p>
            </div>
          )}

          {step === 6 && (
            <div>
              <StepHeading eyebrow="STEP 7 — SUMMARY">
                Your <em className="font-medium">selections</em> so far.
              </StepHeading>
              <SummaryPanel title="YOUR SELECTION SUMMARY" rows={summaryRows} total={breakdown.total} />
            </div>
          )}

          {step === 7 && (
            <div className="grid gap-10 md:grid-cols-2">
              <div>
                <StepHeading eyebrow="STEP 8 — YOUR DETAILS">
                  Where should we <em className="font-medium">send this?</em>
                </StepHeading>
                <div className="flex flex-col gap-6">
                  <FloatInput
                    label="YOUR NAME"
                    placeholder="Full name"
                    value={form.name}
                    onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                  />
                  <FloatInput
                    label="PHONE"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                  />
                  <FloatInput
                    label="SITE ADDRESS"
                    placeholder="Where the kitchen will be installed"
                    value={form.address}
                    onChange={(v) => setForm((f) => ({ ...f, address: v }))}
                  />
                </div>
              </div>
              <SummaryPanel title="YOUR SELECTION SUMMARY" rows={summaryRows} total={breakdown.total} />
            </div>
          )}
        </StepPanel>
      </div>

      <BottomBar
        onBack={() => go(step - 1)}
        onContinue={onContinue}
        canContinue={canGo}
        showBack={step > 0}
        continueLabel={step === 7 ? "Continue on WhatsApp" : "Continue"}
      />
    </div>
  );
}
