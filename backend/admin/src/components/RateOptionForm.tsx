import type { RateOption } from "../types";
import RowCard, { inputClass } from "./RowCard";

/** Used for both kitchen drawer brands and wardrobe drawer channel options —
 * a per-sqft rate plus an exclusive "default" flag (exactly one per list). */
export default function RateOptionForm({
  item,
  onChange,
  onRemove,
  onSetDefault,
}: {
  item: RateOption;
  onChange: (next: RateOption) => void;
  onRemove: () => void;
  onSetDefault: () => void;
}) {
  const update = <K extends keyof RateOption>(key: K, value: RateOption[K]) =>
    onChange({ ...item, [key]: value });

  return (
    <RowCard id={item.id} onRemove={onRemove}>
      <label className="flex flex-col gap-1.5 text-sm text-ink">
        Label
        <input
          className={inputClass}
          value={item.label}
          onChange={(e) => update("label", e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm text-ink">
        Extra rate (₹/sqft)
        <input
          type="number"
          className={inputClass}
          value={item.ratePerSqft}
          onChange={(e) => update("ratePerSqft", Number(e.target.value))}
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
      <label className="col-span-2 flex items-center gap-2 text-sm text-ink">
        <input type="radio" checked={item.isDefault} onChange={onSetDefault} />
        Default selection
      </label>
    </RowCard>
  );
}
