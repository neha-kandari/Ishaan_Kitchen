import { useEffect, useState } from "react";
import { getAdminPricing, putAdminPricing } from "../lib/api";
import type { CalculatorKind, KitchenPricingConfig, PricingConfig, WardrobePricingConfig } from "../types";
import AdminLayout from "../components/AdminLayout";
import StatCard from "../components/StatCard";
import PricePreview from "../components/PricePreview";
import OptionList from "../components/OptionList";
import KitchenLayoutForm from "../components/KitchenLayoutForm";
import HeightOptionForm from "../components/HeightOptionForm";
import WoodOptionForm from "../components/WoodOptionForm";
import FinishOptionForm from "../components/FinishOptionForm";
import RateOptionForm from "../components/RateOptionForm";
import FlatAddOnForm from "../components/FlatAddOnForm";
import InfoOptionForm from "../components/InfoOptionForm";

const KIND_LABEL: Record<CalculatorKind, string> = {
  kitchen: "Kitchen Pricing",
  wardrobe: "Wardrobe Pricing",
};

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function setDefaultIn<T extends { id: string; isDefault: boolean }>(items: T[], id: string): T[] {
  return items.map((i) => ({ ...i, isDefault: i.id === id }));
}

export default function PricingEditorPage() {
  const [kind, setKind] = useState<CalculatorKind>("kitchen");
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    setLoading(true);
    setStatus(null);
    getAdminPricing(kind)
      .then(setConfig)
      .catch((err) => setStatus({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, [kind]);

  const errors: string[] = [];
  if (config) {
    const checkUnique = (items: { id: string }[], label: string) => {
      if (new Set(items.map((i) => i.id)).size !== items.length) errors.push(`${label} ids must be unique.`);
    };
    const checkOneDefault = (items: { isDefault: boolean }[], label: string) => {
      if (items.filter((i) => i.isDefault).length !== 1) errors.push(`Exactly one ${label} must be marked default.`);
    };
    checkUnique(config.woodOptions, "Wood option");
    checkUnique(config.finishOptions, "Finish option");
    if (config.kind === "kitchen") {
      checkUnique(config.layouts, "Layout");
      checkUnique(config.drawerBrands, "Drawer brand");
      checkUnique(config.tallUnitOptions, "Tall unit option");
      checkUnique(config.extras, "Extra");
      checkOneDefault(config.drawerBrands, "drawer brand");
      if (config.layouts.some((l) => l.sides.length === 0)) {
        errors.push("Every layout must measure at least one side.");
      }
    } else {
      checkUnique(config.drawerChannelOptions, "Drawer channel option");
      checkUnique(config.openingOptions, "Opening option");
      checkUnique(config.accessories, "Accessory");
      checkOneDefault(config.drawerChannelOptions, "drawer channel option");
    }
  }

  const onSave = async () => {
    if (!config || errors.length > 0) return;
    setSaving(true);
    setStatus(null);
    try {
      const saved =
        config.kind === "kitchen"
          ? await putAdminPricing("kitchen", {
              layouts: config.layouts,
              heightOptions: config.heightOptions,
              woodOptions: config.woodOptions,
              finishOptions: config.finishOptions,
              drawerBrands: config.drawerBrands,
              tallUnitOptions: config.tallUnitOptions,
              hingeInfo: config.hingeInfo,
              extras: config.extras,
            })
          : await putAdminPricing("wardrobe", {
              woodOptions: config.woodOptions,
              finishOptions: config.finishOptions,
              drawerChannelOptions: config.drawerChannelOptions,
              openingOptions: config.openingOptions,
              accessories: config.accessories,
            });
      setConfig(saved);
      setStatus({ type: "ok", text: "Saved." });
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={KIND_LABEL[kind]}
      subtitle="Pricing Admin"
      activeKind={kind}
      onSelectKind={setKind}
    >
      {loading && <p className="text-sm text-stone-text">Loading…</p>}

      {!loading && config && (
        <div className="mx-auto flex max-w-5xl flex-col gap-10">
          {config.kind === "kitchen" ? (
            <KitchenEditor config={config} setConfig={setConfig} />
          ) : (
            <WardrobeEditor config={config} setConfig={setConfig} />
          )}

          {/* Save bar */}
          <div className="sticky bottom-0 -mx-8 border-t border-stone/40 bg-cream/95 px-8 py-4 backdrop-blur-sm">
            {errors.length > 0 && (
              <ul className="mb-3 list-disc pl-5 text-sm text-red-600">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
            {status && (
              <p
                className={`mb-3 text-sm ${
                  status.type === "ok" ? "text-green-700" : "text-red-600"
                }`}
              >
                {status.text}
              </p>
            )}
            <button
              type="button"
              disabled={saving || errors.length > 0}
              onClick={onSave}
              className="rounded-lg bg-ink px-6 py-2.5 text-sm font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function KitchenEditor({
  config,
  setConfig,
}: {
  config: KitchenPricingConfig;
  setConfig: (c: KitchenPricingConfig) => void;
}) {
  const avgFinishRate = config.finishOptions.length
    ? Math.round(
        config.finishOptions.reduce((sum, f) => sum + f.ratePerSqft, 0) / config.finishOptions.length
      )
    : 0;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Layouts" value={String(config.layouts.length)} />
        <StatCard label="Finishes" value={String(config.finishOptions.length)} />
        <StatCard label="Avg. finish rate / sqft" value={`₹${avgFinishRate.toLocaleString("en-IN")}`} />
        <StatCard label="Drawer brands" value={String(config.drawerBrands.length)} />
      </div>

      <section>
        <h2 className="mb-1 font-serif text-xl font-light text-ink">Price Preview</h2>
        <p className="mb-4 text-sm text-stone-text">
          Recalculated instantly, including any unsaved edits below. Sanity-check a rate change
          here before saving.
        </p>
        <PricePreview config={config} />
      </section>

      <OptionList
        title="Layouts"
        items={config.layouts}
        onChange={(layouts) => setConfig({ ...config, layouts })}
        newItem={() => ({ id: makeId("layout"), label: "New Layout", sides: ["A" as const] })}
        addLabel="+ Add layout"
        renderItem={(item, update, onRemove) => (
          <KitchenLayoutForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Ceiling Height Options"
        items={config.heightOptions}
        onChange={(heightOptions) => setConfig({ ...config, heightOptions })}
        newItem={() => ({ id: makeId("height"), label: "New Height", multiplier: 5 })}
        addLabel="+ Add height option"
        renderItem={(item, update, onRemove) => (
          <HeightOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Wood Options"
        items={config.woodOptions}
        onChange={(woodOptions) => setConfig({ ...config, woodOptions })}
        newItem={() => ({ id: makeId("wood"), label: "New Wood", desc: "", surchargePerSqft: 0 })}
        addLabel="+ Add wood option"
        renderItem={(item, update, onRemove) => (
          <WoodOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Shutter Finishes"
        items={config.finishOptions}
        onChange={(finishOptions) => setConfig({ ...config, finishOptions })}
        newItem={() => ({ id: makeId("finish"), label: "New Finish", desc: "", ratePerSqft: 0 })}
        addLabel="+ Add finish"
        renderItem={(item, update, onRemove) => (
          <FinishOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Drawer Brands"
        items={config.drawerBrands}
        onChange={(drawerBrands) => setConfig({ ...config, drawerBrands })}
        newItem={() => ({
          id: makeId("brand"),
          label: "New Brand",
          desc: "",
          ratePerSqft: 0,
          isDefault: false,
        })}
        addLabel="+ Add drawer brand"
        renderItem={(item, update, onRemove) => (
          <RateOptionForm
            key={item.id}
            item={item}
            onChange={update}
            onRemove={onRemove}
            onSetDefault={() =>
              setConfig({ ...config, drawerBrands: setDefaultIn(config.drawerBrands, item.id) })
            }
          />
        )}
      />

      <section>
        <h2 className="mb-1 font-serif text-xl font-light text-ink">Hinge Info</h2>
        <p className="mb-4 text-sm text-stone-text">
          Informational card shown on the Hardware step — no price impact, every kitchen gets the
          same hinges.
        </p>
        <InfoOptionForm
          item={config.hingeInfo}
          onChange={(hingeInfo) => setConfig({ ...config, hingeInfo })}
        />
      </section>

      <OptionList
        title="Tall Units"
        items={config.tallUnitOptions}
        onChange={(tallUnitOptions) => setConfig({ ...config, tallUnitOptions })}
        newItem={() => ({ id: makeId("tall"), label: "New Tall Unit", amount: 0 })}
        addLabel="+ Add tall unit"
        renderItem={(item, update, onRemove) => (
          <FlatAddOnForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Extras"
        items={config.extras}
        onChange={(extras) => setConfig({ ...config, extras })}
        newItem={() => ({ id: makeId("extra"), label: "New Extra", amount: 0 })}
        addLabel="+ Add extra"
        renderItem={(item, update, onRemove) => (
          <FlatAddOnForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />
    </>
  );
}

function WardrobeEditor({
  config,
  setConfig,
}: {
  config: WardrobePricingConfig;
  setConfig: (c: WardrobePricingConfig) => void;
}) {
  const avgFinishRate = config.finishOptions.length
    ? Math.round(
        config.finishOptions.reduce((sum, f) => sum + f.ratePerSqft, 0) / config.finishOptions.length
      )
    : 0;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Finishes" value={String(config.finishOptions.length)} />
        <StatCard label="Avg. finish rate / sqft" value={`₹${avgFinishRate.toLocaleString("en-IN")}`} />
        <StatCard label="Drawer channels" value={String(config.drawerChannelOptions.length)} />
        <StatCard label="Accessories" value={String(config.accessories.length)} />
      </div>

      <section>
        <h2 className="mb-1 font-serif text-xl font-light text-ink">Price Preview</h2>
        <p className="mb-4 text-sm text-stone-text">
          Recalculated instantly, including any unsaved edits below. Sanity-check a rate change
          here before saving.
        </p>
        <PricePreview config={config} />
      </section>

      <OptionList
        title="Wood Options"
        items={config.woodOptions}
        onChange={(woodOptions) => setConfig({ ...config, woodOptions })}
        newItem={() => ({ id: makeId("wood"), label: "New Wood", desc: "", surchargePerSqft: 0 })}
        addLabel="+ Add wood option"
        renderItem={(item, update, onRemove) => (
          <WoodOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Shutter Finishes"
        items={config.finishOptions}
        onChange={(finishOptions) => setConfig({ ...config, finishOptions })}
        newItem={() => ({ id: makeId("finish"), label: "New Finish", desc: "", ratePerSqft: 0 })}
        addLabel="+ Add finish"
        renderItem={(item, update, onRemove) => (
          <FinishOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Drawer Channel Options"
        items={config.drawerChannelOptions}
        onChange={(drawerChannelOptions) => setConfig({ ...config, drawerChannelOptions })}
        newItem={() => ({
          id: makeId("channel"),
          label: "New Channel",
          desc: "",
          ratePerSqft: 0,
          isDefault: false,
        })}
        addLabel="+ Add drawer channel option"
        renderItem={(item, update, onRemove) => (
          <RateOptionForm
            key={item.id}
            item={item}
            onChange={update}
            onRemove={onRemove}
            onSetDefault={() =>
              setConfig({
                ...config,
                drawerChannelOptions: setDefaultIn(config.drawerChannelOptions, item.id),
              })
            }
          />
        )}
      />

      <OptionList
        title="Opening Types"
        description="Informational cards shown on the Hardware step — openable vs. sliding, no price impact."
        items={config.openingOptions}
        onChange={(openingOptions) => setConfig({ ...config, openingOptions })}
        newItem={() => ({ id: makeId("opening"), label: "New Opening Type", desc: "" })}
        addLabel="+ Add opening type"
        renderItem={(item, update, onRemove) => (
          <InfoOptionForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />

      <OptionList
        title="Accessories"
        items={config.accessories}
        onChange={(accessories) => setConfig({ ...config, accessories })}
        newItem={() => ({ id: makeId("accessory"), label: "New Accessory", amount: 0 })}
        addLabel="+ Add accessory"
        renderItem={(item, update, onRemove) => (
          <FlatAddOnForm key={item.id} item={item} onChange={update} onRemove={onRemove} />
        )}
      />
    </>
  );
}
