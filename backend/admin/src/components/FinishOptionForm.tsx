import type { FinishOption } from "../types";
import RowCard, { inputClass } from "./RowCard";

export default function FinishOptionForm({
  item,
  onChange,
  onRemove,
}: {
  item: FinishOption;
  onChange: (next: FinishOption) => void;
  onRemove: () => void;
}) {
  const update = <K extends keyof FinishOption>(key: K, value: FinishOption[K]) =>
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
        Rate (₹/sqft)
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
    </RowCard>
  );
}
