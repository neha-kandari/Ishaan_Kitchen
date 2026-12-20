import { useEffect, useState } from "react";
import type { KitchenPricingConfig, WardrobePricingConfig } from "../types";
import { calcKitchenTotal, calcWardrobeTotal, formatRupees } from "../lib/pricing";

/** Live "what would the customer see" preview — recalculates instantly from
 * whatever's currently in the form (including unsaved edits), using the
 * exact same formula as the public calculator. Lets an admin sanity-check a
 * rate change before saving. Tall units / extras / accessories are left
 * unselected here — this is a quick sanity check, not the full wizard. */
export default function PricePreview({
  config,
}: {
  config: KitchenPricingConfig | WardrobePricingConfig;
}) {
  if (config.kind === "kitchen") return <KitchenPreview config={config} />;
  return <WardrobePreview config={config} />;
}

function KitchenPreview({ config }: { config: KitchenPricingConfig }) {
  const [layoutId, setLayoutId] = useState(config.layouts[0]?.id ?? "");
  const [measurements, setMeasurements] = useState({ A: 10, B: 10, C: 10 });
  const [heightId, setHeightId] = useState(config.heightOptions[0]?.id ?? "");
  const [woodId, setWoodId] = useState(config.woodOptions[0]?.id ?? "");
  const [finishId, setFinishId] = useState(config.finishOptions[0]?.id ?? "");
  const [drawerBrandId, setDrawerBrandId] = useState(
    config.drawerBrands.find((d) => d.isDefault)?.id ?? config.drawerBrands[0]?.id ?? ""
  );

  const layout = config.layouts.find((l) => l.id === layoutId);

  useEffect(() => {
    if (!layout && config.layouts[0]) setLayoutId(config.layouts[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.layouts]);

  if (!layout || !config.heightOptions[0] || !config.woodOptions[0] || !config.finishOptions[0] || !config.drawerBrands[0]) {
    return <p className="text-sm text-stone-text">Add at least one of each option to preview prices.</p>;
  }

  const breakdown = calcKitchenTotal(config, {
    layoutId,
    measurements,
    heightId,
    woodId,
    finishId,
    drawerBrandId,
    tallUnitIds: [],
    extraIds: [],
  });

  return (
    <div className="rounded-xl border border-stone/40 bg-cream p-5">
      <div className="mb-5 flex flex-wrap items-end gap-5">
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Layout
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={layoutId}
            onChange={(e) => setLayoutId(e.target.value)}
          >
            {config.layouts.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>

        {layout.sides.map((side) => (
          <label key={side} className="flex flex-col gap-1.5 text-sm text-ink">
            Wall {side} (ft)
            <input
              type="number"
              min={0}
              className="w-24 rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
              value={measurements[side]}
              onChange={(e) =>
                setMeasurements({ ...measurements, [side]: Number(e.target.value) })
              }
            />
          </label>
        ))}

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Ceiling height
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={heightId}
            onChange={(e) => setHeightId(e.target.value)}
          >
            {config.heightOptions.map((h) => (
              <option key={h.id} value={h.id}>
                {h.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Wood
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={woodId}
            onChange={(e) => setWoodId(e.target.value)}
          >
            {config.woodOptions.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Finish
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={finishId}
            onChange={(e) => setFinishId(e.target.value)}
          >
            {config.finishOptions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Drawer brand
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={drawerBrandId}
            onChange={(e) => setDrawerBrandId(e.target.value)}
          >
            {config.drawerBrands.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>

        <p className="pb-2 text-sm text-stone-text">= {breakdown.sqft.toFixed(1)} sqft</p>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-accent/30 bg-beige/30 px-4 py-3 text-sm">
        <Row label="Shutter (finish × sqft)" value={breakdown.shutterCost} />
        <Row label="Wood surcharge" value={breakdown.woodSurcharge} />
        <Row label="Drawer brand" value={breakdown.drawerCost} />
        <div className="mt-1 flex items-center justify-between border-t border-accent/20 pt-2 font-serif text-base text-ink">
          <span>Total (excl. tall units / extras)</span>
          <span>{formatRupees(breakdown.total)}</span>
        </div>
      </div>
    </div>
  );
}

function WardrobePreview({ config }: { config: WardrobePricingConfig }) {
  const [width, setWidth] = useState(8);
  const [height, setHeight] = useState(8);
  const [woodId, setWoodId] = useState(config.woodOptions[0]?.id ?? "");
  const [finishId, setFinishId] = useState(config.finishOptions[0]?.id ?? "");
  const [drawerChannelId, setDrawerChannelId] = useState(
    config.drawerChannelOptions.find((d) => d.isDefault)?.id ??
      config.drawerChannelOptions[0]?.id ??
      ""
  );

  if (!config.woodOptions[0] || !config.finishOptions[0] || !config.drawerChannelOptions[0]) {
    return <p className="text-sm text-stone-text">Add at least one of each option to preview prices.</p>;
  }

  const breakdown = calcWardrobeTotal(config, {
    width,
    height,
    woodId,
    finishId,
    drawerChannelId,
    accessoryIds: [],
  });

  return (
    <div className="rounded-xl border border-stone/40 bg-cream p-5">
      <div className="mb-5 flex flex-wrap items-end gap-5">
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Width (ft)
          <input
            type="number"
            min={0}
            className="w-24 rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Height (ft)
          <input
            type="number"
            min={0}
            className="w-24 rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Wood
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={woodId}
            onChange={(e) => setWoodId(e.target.value)}
          >
            {config.woodOptions.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Finish
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={finishId}
            onChange={(e) => setFinishId(e.target.value)}
          >
            {config.finishOptions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Drawer channel
          <select
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
            value={drawerChannelId}
            onChange={(e) => setDrawerChannelId(e.target.value)}
          >
            {config.drawerChannelOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>

        <p className="pb-2 text-sm text-stone-text">= {breakdown.sqft.toFixed(1)} sqft</p>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-accent/30 bg-beige/30 px-4 py-3 text-sm">
        <Row label="Shutter (finish × sqft)" value={breakdown.shutterCost} />
        <Row label="Wood surcharge" value={breakdown.woodSurcharge} />
        <Row label="Drawer channel" value={breakdown.drawerChannelCost} />
        <div className="mt-1 flex items-center justify-between border-t border-accent/20 pt-2 font-serif text-base text-ink">
          <span>Total (excl. accessories)</span>
          <span>{formatRupees(breakdown.total)}</span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-ink/80">
      <span>{label}</span>
      <span>{formatRupees(value)}</span>
    </div>
  );
}
