import type { InfoOption } from "../types";
import { inputClass } from "./RowCard";

/** Label + description only, no price — used for wardrobe opening-type
 * entries (a list) and the kitchen's single fixed hinge info card (no
 * remove button, since it isn't a list). */
export default function InfoOptionForm({
  item,
  onChange,
  onRemove,
}: {
  item: InfoOption;
  onChange: (next: InfoOption) => void;
  onRemove?: () => void;
}) {
  const update = <K extends keyof InfoOption>(key: K, value: InfoOption[K]) =>
    onChange({ ...item, [key]: value });

  return (
    <div className="rounded-xl border border-stone/40 bg-cream p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-beige/60 px-2.5 py-1 font-mono text-[10px] text-stone-text">
          {item.id}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs font-medium text-red-600/80 hover:text-red-700"
          >
            Remove
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Label
          <input
            className={inputClass}
            value={item.label}
            onChange={(e) => update("label", e.target.value)}
          />
        </label>
        <label className="col-span-2 flex flex-col gap-1.5 text-sm text-ink">
          Description
          <textarea
            rows={2}
            className={inputClass}
            value={item.desc}
            onChange={(e) => update("desc", e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
