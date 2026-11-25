import type { LayoutOption } from "../types";

interface Props {
  layout: LayoutOption;
  onChange: (next: LayoutOption) => void;
  onRemove: () => void;
}

export default function LayoutOptionForm({ layout, onChange, onRemove }: Props) {
  const update = <K extends keyof LayoutOption>(key: K, value: LayoutOption[K]) =>
    onChange({ ...layout, [key]: value });

  return (
    <div className="rounded-lg border border-neutral-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-xs text-neutral-400">{layout.id}</span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-red-600 hover:underline"
        >
          Remove
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Label
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={layout.label}
            onChange={(e) => update("label", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Best for
          <input
            className="rounded border border-neutral-300 px-2 py-1"
            value={layout.bestFor}
            onChange={(e) => update("bestFor", e.target.value)}
          />
        </label>
        <label className="col-span-2 flex flex-col gap-1 text-sm">
          Description
          <textarea
            className="rounded border border-neutral-300 px-2 py-1"
            value={layout.desc}
            onChange={(e) => update("desc", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Default wall A (ft)
          <input
            type="number"
            className="rounded border border-neutral-300 px-2 py-1"
            value={layout.defaults.A}
            onChange={(e) =>
              update("defaults", { ...layout.defaults, A: Number(e.target.value) })
            }
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Default wall B (ft)
          <input
            type="number"
            className="rounded border border-neutral-300 px-2 py-1"
            value={layout.defaults.B}
            onChange={(e) =>
              update("defaults", { ...layout.defaults, B: Number(e.target.value) })
            }
          />
        </label>
      </div>
    </div>
  );
}
