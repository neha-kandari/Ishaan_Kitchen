import { useEffect, useMemo, useState } from "react";
import {
  createFixture,
  deleteFixture,
  getAdminFixtures,
  updateFixture,
  updateFixtureCategory,
} from "../lib/api";
import type { Fixture, FixtureKind } from "../types";
import AdminLayout from "../components/AdminLayout";

const KIND_LABELS: Record<FixtureKind, string> = {
  kitchen: "Kitchen",
  wardrobe: "Wardrobe",
};

type ViewFilter = "active" | "archived" | "all";

const VIEW_LABELS: Record<ViewFilter, string> = {
  active: "Live",
  archived: "Archived",
  all: "All",
};

interface Category {
  slug: string;
  label: string;
  blurb: string;
  order: number;
  fixtures: Fixture[];
}

function groupByCategory(fixtures: Fixture[]): Category[] {
  const bySlug = new Map<string, Category>();
  const order: string[] = [];
  for (const f of fixtures) {
    let cat = bySlug.get(f.categorySlug);
    if (!cat) {
      cat = { slug: f.categorySlug, label: f.categoryLabel, blurb: f.categoryBlurb, order: f.categoryOrder, fixtures: [] };
      bySlug.set(f.categorySlug, cat);
      order.push(f.categorySlug);
    }
    cat.fixtures.push(f);
  }
  return order
    .map((slug) => bySlug.get(slug)!)
    .sort((a, b) => a.order - b.order);
}

export default function FixturesPage() {
  const [kind, setKind] = useState<FixtureKind>("kitchen");
  const [fixtures, setFixtures] = useState<Fixture[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewFilter>("active");

  function reload(selectedKind: FixtureKind) {
    setFixtures(null);
    getAdminFixtures(selectedKind)
      .then(setFixtures)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load fixtures"));
  }

  useEffect(() => {
    setError(null);
    reload(kind);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  const categories = useMemo(() => (fixtures ? groupByCategory(fixtures) : null), [fixtures]);

  const visibleCategories = categories
    ?.map((cat) => ({
      ...cat,
      fixtures: cat.fixtures.filter((f) =>
        view === "all" ? true : view === "archived" ? f.archived : !f.archived
      ),
    }))
    .filter((cat) => cat.fixtures.length > 0);

  const existingCategoryOptions = useMemo(
    () =>
      (categories ?? []).map((c) => ({ slug: c.slug, label: c.label, blurb: c.blurb })),
    [categories]
  );

  return (
    <AdminLayout title="Fixtures" subtitle="Kitchen &amp; Wardrobe Hardware Library">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(["kitchen", "wardrobe"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  kind === k ? "bg-ink text-cream" : "bg-beige/40 text-ink/70 hover:bg-beige/60"
                }`}
              >
                {KIND_LABELS[k]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 rounded-full bg-beige/30 p-1">
            {(["active", "archived", "all"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  view === v ? "bg-ink text-cream" : "text-ink/60 hover:bg-beige/60"
                }`}
              >
                {VIEW_LABELS[v]}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <UploadForm
          kind={kind}
          existingCategories={existingCategoryOptions}
          onUploaded={() => reload(kind)}
        />

        {!fixtures && !error && <p className="text-sm text-stone-text">Loading…</p>}
        {visibleCategories && visibleCategories.length === 0 && (
          <p className="text-sm text-stone-text">
            No {VIEW_LABELS[view].toLowerCase()} {KIND_LABELS[kind]} fixtures
            {view === "active" ? " yet — add one above." : "."}
          </p>
        )}

        {visibleCategories?.map((cat) => (
          <CategorySection
            key={cat.slug}
            kind={kind}
            category={cat}
            onChanged={() => reload(kind)}
          />
        ))}
      </div>
    </AdminLayout>
  );
}

function CategorySection({
  kind,
  category,
  onChanged,
}: {
  kind: FixtureKind;
  category: Category;
  onChanged: () => void;
}) {
  const [label, setLabel] = useState(category.label);
  const [blurb, setBlurb] = useState(category.blurb);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = label !== category.label || blurb !== category.blurb;

  async function handleSaveCategory() {
    setBusy(true);
    setError(null);
    try {
      await updateFixtureCategory(kind, category.slug, { categoryLabel: label, categoryBlurb: blurb });
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-stone/40 bg-cream p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full max-w-[260px] rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm font-medium outline-none focus:border-ink"
          />
          <input
            type="text"
            value={blurb}
            onChange={(e) => setBlurb(e.target.value)}
            placeholder="Category blurb"
            className="w-full flex-1 rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm outline-none focus:border-ink"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-wide text-stone-text">/{category.slug}</span>
          <button
            type="button"
            onClick={handleSaveCategory}
            disabled={busy || !dirty}
            className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {busy ? "Saving…" : "Save category"}
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {category.fixtures.map((fixture) => (
          <FixtureCard key={fixture.id} fixture={fixture} onChanged={onChanged} />
        ))}
      </div>
    </div>
  );
}

function UploadForm({
  kind,
  existingCategories,
  onUploaded,
}: {
  kind: FixtureKind;
  existingCategories: { slug: string; label: string; blurb: string }[];
  onUploaded: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [categoryChoice, setCategoryChoice] = useState<string>("__new__");
  const [newSlug, setNewSlug] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newBlurb, setNewBlurb] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNewCategory = categoryChoice === "__new__";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Choose an image file first");
      return;
    }
    const existing = existingCategories.find((c) => c.slug === categoryChoice);
    const categorySlug = isNewCategory ? newSlug.trim().toLowerCase().replace(/\s+/g, "-") : existing!.slug;
    const categoryLabel = isNewCategory ? newLabel.trim() : existing!.label;
    const categoryBlurb = isNewCategory ? newBlurb.trim() : existing!.blurb;
    if (!categorySlug || !categoryLabel) {
      setError("Category slug and label are required");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await createFixture(kind, file, { categorySlug, categoryLabel, categoryBlurb, alt });
      setFile(null);
      setAlt("");
      setNewSlug("");
      setNewLabel("");
      setNewBlurb("");
      (document.getElementById("fixture-file-input") as HTMLInputElement | null)!.value = "";
      onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border border-stone/40 bg-cream p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-text">
        Add a {KIND_LABELS[kind]} fixture
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <input
          id="fixture-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-cream"
        />
        <input
          type="text"
          placeholder="Alt text (e.g. Soft-close cabinet hinge)"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          required
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
        />
        <select
          value={categoryChoice}
          onChange={(e) => setCategoryChoice(e.target.value)}
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 text-sm outline-none focus:border-ink"
        >
          <option value="__new__">+ New category…</option>
          {existingCategories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
        {isNewCategory && (
          <input
            type="text"
            placeholder="New category slug (e.g. tall-units)"
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
          />
        )}
        {isNewCategory && (
          <input
            type="text"
            placeholder="New category label (e.g. Tall Units)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
          />
        )}
        {isNewCategory && (
          <input
            type="text"
            placeholder="New category blurb"
            value={newBlurb}
            onChange={(e) => setNewBlurb(e.target.value)}
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink sm:col-span-2"
          />
        )}
      </div>
      <p className="text-xs text-stone-text">JPEG, PNG, or WebP — under 4 MB.</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-lg bg-ink px-4 py-2 text-xs font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}

function FixtureCard({ fixture, onChanged }: { fixture: Fixture; onChanged: () => void }) {
  const [alt, setAlt] = useState(fixture.alt);
  const [order, setOrder] = useState(fixture.order);
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = alt !== fixture.alt || order !== fixture.order || replaceFile !== null;

  async function handleSave() {
    setBusy(true);
    setError(null);
    try {
      await updateFixture(fixture.id, { alt, order }, replaceFile ?? undefined);
      setReplaceFile(null);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Permanently delete "${fixture.alt}"? This can't be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteFixture(fixture.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
      setBusy(false);
    }
  }

  async function handleToggleArchive() {
    setBusy(true);
    setError(null);
    try {
      await updateFixture(fixture.id, { archived: !fixture.archived });
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-stone/40 bg-bg-warm p-4">
      <div className="relative">
        <img src={fixture.src} alt={fixture.alt} className="h-40 w-full rounded-lg object-cover" />
        {fixture.archived && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-cream">
            Archived
          </span>
        )}
      </div>
      <input
        type="text"
        value={alt}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="Alt text"
        className="rounded-lg border border-stone/50 bg-cream px-2.5 py-1.5 text-sm outline-none focus:border-ink"
      />
      <input
        type="number"
        value={order}
        onChange={(e) => setOrder(Number(e.target.value))}
        title="Sort order — lower shows first"
        className="rounded-lg border border-stone/50 bg-cream px-2.5 py-1.5 text-sm outline-none focus:border-ink"
      />
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setReplaceFile(e.target.files?.[0] ?? null)}
        title="Replace this photo"
        className="text-xs text-stone-text file:mr-2 file:rounded-md file:border-0 file:bg-beige/60 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-ink"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={busy || !dirty}
          className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={handleToggleArchive}
          disabled={busy}
          className="rounded-lg border border-stone/50 px-3 py-1.5 text-xs font-medium text-ink/70 hover:bg-beige/40 disabled:opacity-40"
        >
          {fixture.archived ? "Restore" : "Archive"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          className="rounded-lg border border-red-600/30 px-3 py-1.5 text-xs font-medium text-red-600/80 hover:bg-red-50 disabled:opacity-40"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
