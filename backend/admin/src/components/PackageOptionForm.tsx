import type { PackageOption } from "../types";

interface Props {
  pkg: PackageOption;
  onChange: (next: PackageOption) => void;
  onRemove: () => void;
  onSetRecommended: () => void;
}

export default function PackageOptionForm({
  pkg,
  onChange,
  onRemove,
  onSetRecommended,
}: Props) {
  const update = <K extends keyof PackageOption>(key: K, value: PackageOption[K]) =>
    onChange({ ...pkg, [key]: value });

  const updateFeature = (idx: number, value: string) => {
    const next = [...pkg.features];
    next[idx] = value;
    update("features", next);
  };

  const removeFeature = (idx: number) =>
    update(
      "features",
      pkg.features.filter((_, i) => i !== idx)
    );

  return (
    <div
      className={`rounded-lg border p-4 ${
        pkg.recommended ? "border-amber-400 bg-amber-50" : "border-neutral-200"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-xs text-neutral-400">{pkg.id}</span>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs">
            <input
              type="radio"
              name="recommended"
              checked={pkg.recommended}
              onChange={onSetRecommended}
            />
            Recommended
          </label>
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-red-600 hover:underline"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Label
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={pkg.label}
            onChange={(e) => update("label", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Tier (e.g. ₹₹₹)
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={pkg.tier}
            onChange={(e) => update("tier", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Sub-label
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={pkg.sub}
            onChange={(e) => update("sub", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Rate (₹ / running ft)
          <input
            type="number"
            min={0}
            className="rounded border border-neutral-300 px-2 py-1 font-semibold"
            value={pkg.rate}
            onChange={(e) => update("rate", Number(e.target.value))}
          />
        </label>
        <label className="col-span-2 flex flex-col gap-1 text-sm">
          Tagline
          <textarea
            className="rounded border border-neutral-300 px-2 py-1"
            value={pkg.tagline}
            onChange={(e) => update("tagline", e.target.value)}
          />
        </label>
        <label className="col-span-2 flex flex-col gap-1 text-sm">
          Image URL
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={pkg.img}
            onChange={(e) => update("img", e.target.value)}
          />
        </label>

        <div className="col-span-2">
          <p className="mb-1.5 text-sm">Features</p>
          <div className="flex flex-col gap-1.5">
            {pkg.features.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
                  value={f}
                  onChange={(e) => updateFeature(i, e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeFeature(i)}
                  className="text-xs text-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => update("features", [...pkg.features, ""])}
              className="self-start text-xs text-neutral-500 hover:text-neutral-800"
            >
              + Add feature
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
