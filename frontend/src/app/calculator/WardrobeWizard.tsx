"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import type { WardrobePricingConfig } from "./configs";
import { calcWardrobeTotal, formatRupees, type WardrobeAnswers } from "./pricing";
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

export default function WardrobeWizard({
  config,
}: {
  config: WardrobePricingConfig;
}) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"f" | "b">("f");

  const [width, setWidth] = useState(10);
  const [height, setHeight] = useState(8);
  const [woodId, setWoodId] = useState(config.woodOptions[0].id);
  const [finishId, setFinishId] = useState(config.finishOptions[0].id);
  const [drawerChannelId, setDrawerChannelId] = useState(
    config.drawerChannelOptions.find((d) => d.isDefault)?.id ?? config.drawerChannelOptions[0].id
  );
  const [openingId, setOpeningId] = useState(config.openingOptions[0].id);
  const [accessoryIds, setAccessoryIds] = useState<string[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  const wood = config.woodOptions.find((w) => w.id === woodId)!;
  const finish = config.finishOptions.find((f) => f.id === finishId)!;
  const drawerChannel = config.drawerChannelOptions.find((d) => d.id === drawerChannelId)!;
  const opening = config.openingOptions.find((o) => o.id === openingId)!;

  const answers: WardrobeAnswers = {
    width,
    height,
    woodId,
    finishId,
    drawerChannelId,
    openingId,
    accessoryIds,
  };
  const breakdown = calcWardrobeTotal(config, answers);

  const go = (n: number) => {
    setDir(n > step ? "f" : "b");
    setStep(n);
  };

  const toggle = (id: string) =>
    setAccessoryIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const canGo = [
    width > 0 && height > 0, // size
    true, // wood
    true, // finish
    true, // hardware
    true, // summary
    Boolean(form.name.trim() && form.phone.trim() && form.address.trim()), // contact
  ][step];

  const submitLead = () => {
    apiPost("/api/leads", {
      kind: "wardrobe",
      name: form.name,
      phone: form.phone,
      siteAddress: form.address,
      selections: { ...answers, woodLabel: wood.label, finishLabel: finish.label },
      summary: summaryRows,
      calculatedTotal: breakdown.total,
    }).catch((err) => {
      console.warn("[calculator] failed to save lead:", err);
    });
  };

  const onContinue = () => {
    if (!canGo) return;
    if (step === 5) {
      submitLead();
      const link = buildWhatsAppLink({
        heading: "wardrobe",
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
    { label: "Width", value: `${width} ft` },
    { label: "Height", value: `${height} ft` },
    { label: "Sqft", value: `${breakdown.sqft.toFixed(1)} sqft` },
    { label: "Wood", value: wood.label },
    { label: "Finish", value: finish.label },
    { label: "Drawer channel", value: drawerChannel.label },
    { label: "Opening", value: opening.label },
    {
      label: "Accessories",
      value:
        config.accessories
          .filter((a) => accessoryIds.includes(a.id))
          .map((a) => a.label)
          .join(", ") || "None",
    },
  ];

  return (
    <div className="min-h-screen bg-cream pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-[980px] px-5 md:px-10">
        <StepPanel key={step} k={step} dir={dir}>
          {step === 0 && (
            <div>
              <StepHeading eyebrow="STEP 1 — SIZE">
                Enter your <em className="font-medium">wardrobe’s</em> width and height.
              </StepHeading>
              <div className="flex flex-wrap gap-8">
                <NumberPill label="Width" value={width} onChange={setWidth} />
                <NumberPill label="Height" value={height} onChange={setHeight} />
                <p className="flex items-end pb-2 font-sans text-sm text-stone-text">
                  = {(width * height).toFixed(1)} sqft
                </p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <StepHeading eyebrow="STEP 2 — WOOD">
                Choose the <em className="font-medium">wood</em> for your wardrobe.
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

          {step === 2 && (
            <div>
              <StepHeading eyebrow="STEP 3 — SHUTTER FINISH">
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

          {step === 3 && (
            <div className="flex flex-col gap-10">
              <div>
                <StepHeading eyebrow="STEP 4 — HARDWARE">
                  Choose your <em className="font-medium">drawer channel.</em>
                </StepHeading>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.drawerChannelOptions.map((d) => (
                    <OptionCard
                      key={d.id}
                      selected={d.id === drawerChannelId}
                      onClick={() => setDrawerChannelId(d.id)}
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
                <p className="mb-4 font-serif text-xl font-light text-ink">Opening type</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.openingOptions.map((o) => (
                    <OptionCard key={o.id} selected={o.id === openingId} onClick={() => setOpeningId(o.id)}>
                      <p className="font-serif text-base">{o.label}</p>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-[#8A8074]">{o.desc}</p>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-4 font-serif text-xl font-light text-ink">Accessories</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.accessories.map((a) => (
                    <OptionCard
                      key={a.id}
                      multi
                      selected={accessoryIds.includes(a.id)}
                      onClick={() => toggle(a.id)}
                    >
                      <p className="font-serif text-base">{a.label}</p>
                      <p className="mt-1 font-sans text-[11px] font-normal text-accent">
                        +{formatRupees(a.amount)}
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

          {step === 4 && (
            <div>
              <StepHeading eyebrow="STEP 5 — SUMMARY">
                Your <em className="font-medium">selections</em> so far.
              </StepHeading>
              <SummaryPanel title="YOUR SELECTION SUMMARY" rows={summaryRows} total={breakdown.total} />
            </div>
          )}

          {step === 5 && (
            <div className="grid gap-10 md:grid-cols-2">
              <div>
                <StepHeading eyebrow="STEP 6 — YOUR DETAILS">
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
                    placeholder="Where the wardrobe will be installed"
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
        continueLabel={step === 5 ? "Continue on WhatsApp" : "Continue"}
      />
    </div>
  );
}
