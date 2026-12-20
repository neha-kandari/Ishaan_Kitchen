import type { FlatAddOn } from "../types";
import RowCard, { inputClass } from "./RowCard";

/** Used for tall units, extras, and accessories — a flat ₹ amount, no
 * per-sqft math involved. */
export default function FlatAddOnForm({
  item,
  onChange,
  onRemove,
}: {
  item: FlatAddOn;
  onChange: (next: FlatAddOn) => void;
  onRemove: () => void;
}) {
  const update = <K extends keyof FlatAddOn>(key: K, value: FlatAddOn[K]) =>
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
        Amount (₹)
        <input
          type="number"
          className={inputClass}
          value={item.amount}
          onChange={(e) => update("amount", Number(e.target.value))}
        />
      </label>
    </RowCard>
  );
}
