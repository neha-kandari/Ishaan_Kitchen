import type { ReactNode } from "react";

/** Shared card chrome for a single row in an OptionList — id badge top-left,
 * Remove button top-right, caller's fields below. */
export default function RowCard({
  id,
  onRemove,
  children,
}: {
  id: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-stone/40 bg-cream p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-beige/60 px-2.5 py-1 font-mono text-[10px] text-stone-text">
          {id}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs font-medium text-red-600/80 hover:text-red-700"
        >
          Remove
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

export const inputClass =
  "rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink";
