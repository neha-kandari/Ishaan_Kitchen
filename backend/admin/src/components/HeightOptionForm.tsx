import type { HeightOption } from "../types";
import RowCard, { inputClass } from "./RowCard";

export default function HeightOptionForm({
  item,
  onChange,
  onRemove,
}: {
  item: HeightOption;
  onChange: (next: HeightOption) => void;
  onRemove: () => void;
}) {
  const update = <K extends keyof HeightOption>(key: K, value: HeightOption[K]) =>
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
        Multiplier (applied to total running ft)
        <input
          type="number"
          step="0.01"
          className={inputClass}
          value={item.multiplier}
          onChange={(e) => update("multiplier", Number(e.target.value))}
        />
      </label>
    </RowCard>
  );
}
