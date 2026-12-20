import type { KitchenLayout } from "../types";
import RowCard, { inputClass } from "./RowCard";

const ALL_SIDES: ("A" | "B" | "C")[] = ["A", "B", "C"];

export default function KitchenLayoutForm({
  item,
  onChange,
  onRemove,
}: {
  item: KitchenLayout;
  onChange: (next: KitchenLayout) => void;
  onRemove: () => void;
}) {
  const toggleSide = (side: "A" | "B" | "C") => {
    const sides = item.sides.includes(side)
      ? item.sides.filter((s) => s !== side)
      : [...item.sides, side];
    onChange({ ...item, sides });
  };

  return (
    <RowCard id={item.id} onRemove={onRemove}>
      <label className="flex flex-col gap-1.5 text-sm text-ink">
        Label
        <input
          className={inputClass}
          value={item.label}
          onChange={(e) => onChange({ ...item, label: e.target.value })}
        />
      </label>
      <div className="flex flex-col gap-1.5 text-sm text-ink">
        Sides measured
        <div className="flex items-center gap-4 pt-2">
          {ALL_SIDES.map((side) => (
            <label key={side} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={item.sides.includes(side)}
                onChange={() => toggleSide(side)}
              />
              {side}
            </label>
          ))}
        </div>
      </div>
    </RowCard>
  );
}
