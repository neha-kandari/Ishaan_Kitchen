import type { ReactNode } from "react";

/** Generic "repeatable row card" list editor — add/remove/update wiring
 * shared across every rate table on the Pricing page (woods, finishes,
 * drawer brands/channels, tall units, extras, accessories, …). Each row's
 * own fields are rendered by `renderItem`. */
export default function OptionList<T extends { id: string }>({
  title,
  description,
  items,
  onChange,
  renderItem,
  newItem,
  addLabel = "+ Add",
}: {
  title: string;
  description?: string;
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, update: (next: T) => void, onRemove: () => void) => ReactNode;
  newItem: () => T;
  addLabel?: string;
}) {
  return (
    <section>
      <h2 className="mb-1 font-serif text-xl font-light text-ink">{title}</h2>
      {description && <p className="mb-4 text-sm text-stone-text">{description}</p>}
      <div className={`flex flex-col gap-3 ${description ? "" : "mt-4"}`}>
        {items.map((item, i) =>
          renderItem(
            item,
            (next) => {
              const copy = [...items];
              copy[i] = next;
              onChange(copy);
            },
            () => onChange(items.filter((_, idx) => idx !== i))
          )
        )}
        {items.length === 0 && (
          <p className="text-sm text-stone-text">Nothing added yet.</p>
        )}
      </div>
      <button
        type="button"
        className="mt-3 text-sm font-medium text-stone-text hover:text-ink"
        onClick={() => onChange([...items, newItem()])}
      >
        {addLabel}
      </button>
    </section>
  );
}
