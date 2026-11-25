import { useEffect, useState } from "react";
import { getAdminPricing, putAdminPricing } from "../lib/api";
import { clearToken } from "../lib/auth";
import type { CalculatorConfig, CalculatorKind, LayoutOption, PackageOption } from "../types";
import LayoutOptionForm from "../components/LayoutOptionForm";
import PackageOptionForm from "../components/PackageOptionForm";

const KINDS: { kind: CalculatorKind; label: string }[] = [
  { kind: "kitchen", label: "Kitchen" },
  { kind: "wardrobe", label: "Wardrobe" },
];

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function PricingEditorPage() {
  const [kind, setKind] = useState<CalculatorKind>("kitchen");
  const [config, setConfig] = useState<CalculatorConfig | null>(null);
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
    const layoutIds = config.layouts.map((l) => l.id);
    const pkgIds = config.packages.map((p) => p.id);
    if (new Set(layoutIds).size !== layoutIds.length) errors.push("Layout IDs must be unique.");
    if (new Set(pkgIds).size !== pkgIds.length) errors.push("Package IDs must be unique.");
    if (config.packages.filter((p) => p.recommended).length !== 1) {
      errors.push("Exactly one package must be marked Recommended.");
    }
    if (config.packages.some((p) => !(p.rate > 0))) {
      errors.push("All package rates must be positive numbers.");
    }
  }

  const updateLayout = (idx: number, next: LayoutOption) => {
    if (!config) return;
    const layouts = [...config.layouts];
    layouts[idx] = next;
    setConfig({ ...config, layouts });
  };

  const updatePackage = (idx: number, next: PackageOption) => {
    if (!config) return;
    const packages = [...config.packages];
    packages[idx] = next;
    setConfig({ ...config, packages });
  };

  const onSave = async () => {
    if (!config || errors.length > 0) return;
    setSaving(true);
    setStatus(null);
    try {
      const saved = await putAdminPricing(kind, {
        eyebrow: config.eyebrow,
        layoutWord: config.layoutWord,
        layouts: config.layouts,
        packages: config.packages,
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
    <div className="min-h-screen bg-neutral-50">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4">
        <h1 className="text-lg font-semibold">Ishaan Kitchen — Pricing Admin</h1>
        <button
          type="button"
          onClick={() => {
            clearToken();
            window.location.href = "/login";
          }}
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          Log out
        </button>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-6 flex gap-2">
          {KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              onClick={() => setKind(k.kind)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                kind === k.kind
                  ? "bg-neutral-900 text-white"
                  : "border border-neutral-300 text-neutral-600"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>

        {loading && <p className="text-sm text-neutral-500">Loading…</p>}

        {!loading && config && (
          <>
            <section className="mb-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
                Layouts
              </h2>
              <div className="flex flex-col gap-3">
                {config.layouts.map((layout, i) => (
                  <LayoutOptionForm
                    key={layout.id}
                    layout={layout}
                    onChange={(next) => updateLayout(i, next)}
                    onRemove={() =>
                      setConfig({
                        ...config,
                        layouts: config.layouts.filter((_, idx) => idx !== i),
                      })
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                className="mt-3 text-sm text-neutral-500 hover:text-neutral-900"
                onClick={() =>
                  setConfig({
                    ...config,
                    layouts: [
                      ...config.layouts,
                      {
                        id: makeId("layout"),
                        label: "New Layout",
                        bestFor: "",
                        desc: "",
                        walls: ["A"],
                        defaults: { A: 8, B: 0 },
                      },
                    ],
                  })
                }
              >
                + Add layout
              </button>
            </section>

            <section className="mb-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
                Packages
              </h2>
              <div className="flex flex-col gap-3">
                {config.packages.map((pkg, i) => (
                  <PackageOptionForm
                    key={pkg.id}
                    pkg={pkg}
                    onChange={(next) => updatePackage(i, next)}
                    onRemove={() =>
                      setConfig({
                        ...config,
                        packages: config.packages.filter((_, idx) => idx !== i),
                      })
                    }
                    onSetRecommended={() =>
                      setConfig({
                        ...config,
                        packages: config.packages.map((p, idx) => ({
                          ...p,
                          recommended: idx === i,
                        })),
                      })
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                className="mt-3 text-sm text-neutral-500 hover:text-neutral-900"
                onClick={() =>
                  setConfig({
                    ...config,
                    packages: [
                      ...config.packages,
                      {
                        id: makeId("pkg"),
                        label: "New Package",
                        tier: "₹₹",
                        sub: "",
                        tagline: "",
                        rate: 10000,
                        features: [],
                        img: "",
                        recommended: false,
                      },
                    ],
                  })
                }
              >
                + Add package
              </button>
            </section>

            {errors.length > 0 && (
              <ul className="mb-4 list-disc pl-5 text-sm text-red-600">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}

            {status && (
              <p
                className={`mb-4 text-sm ${
                  status.type === "ok" ? "text-green-600" : "text-red-600"
                }`}
              >
                {status.text}
              </p>
            )}

            <button
              type="button"
              disabled={saving || errors.length > 0}
              onClick={onSave}
              className="rounded bg-neutral-900 px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
