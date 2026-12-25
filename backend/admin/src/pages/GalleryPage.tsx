import { useEffect, useState } from "react";
import {
  createGalleryImage,
  deleteGalleryImage,
  getAdminGallery,
  updateGalleryImage,
} from "../lib/api";
import type { GalleryImage, GalleryKind } from "../types";
import AdminLayout from "../components/AdminLayout";

// Images now come straight from Cloudinary as full URLs — no local prefix
// needed (unlike the old Netlify Blobs proxy route).
function imageUrl(image: GalleryImage): string {
  return image.src;
}

const KIND_LABELS: Record<GalleryKind, string> = {
  kitchen: "Kitchen",
  wardrobe: "Wardrobe",
  bathroom: "Bathroom",
  tvpanel: "TV Panel",
};

export default function GalleryPage() {
  const [kind, setKind] = useState<GalleryKind>("kitchen");
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reload(selectedKind: GalleryKind) {
    setImages(null);
    getAdminGallery(selectedKind)
      .then(setImages)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load gallery"));
  }

  useEffect(() => {
    setError(null);
    reload(kind);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  return (
    <AdminLayout title="Gallery" subtitle="Kitchen, Wardrobe, Bathroom &amp; TV Panel Photos">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          {(["kitchen", "wardrobe", "bathroom", "tvpanel"] as const).map((k) => (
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

        {error && <p className="text-sm text-red-600">{error}</p>}

        <UploadForm kind={kind} onUploaded={() => reload(kind)} />

        {!images && !error && <p className="text-sm text-stone-text">Loading…</p>}
        {images && images.length === 0 && (
          <p className="text-sm text-stone-text">No {KIND_LABELS[kind]} photos yet — add one above.</p>
        )}

        {images && images.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <GalleryImageCard
                key={image.id}
                image={image}
                onChanged={() => reload(kind)}
              />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

function UploadForm({
  kind,
  onUploaded,
}: {
  kind: GalleryKind;
  onUploaded: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [tag, setTag] = useState("Completed Project");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Choose an image file first");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createGalleryImage(kind, file, { alt, caption, tag });
      setFile(null);
      setAlt("");
      setCaption("");
      setTag("Completed Project");
      (document.getElementById("gallery-file-input") as HTMLInputElement | null)!.value = "";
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
        Add a {KIND_LABELS[kind]} photo
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <input
          id="gallery-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-cream"
        />
        <input
          type="text"
          placeholder="Caption (e.g. Kitchen 43)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          required
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
        />
        <input
          type="text"
          placeholder="Alt text (for accessibility/SEO)"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          required
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
        />
        <input
          type="text"
          placeholder="Tag"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          required
          className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2 outline-none focus:border-ink"
        />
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

function GalleryImageCard({
  image,
  onChanged,
}: {
  image: GalleryImage;
  onChanged: () => void;
}) {
  const [alt, setAlt] = useState(image.alt);
  const [caption, setCaption] = useState(image.caption);
  const [tag, setTag] = useState(image.tag);
  const [order, setOrder] = useState(image.order);
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    alt !== image.alt ||
    caption !== image.caption ||
    tag !== image.tag ||
    order !== image.order ||
    replaceFile !== null;

  async function handleSave() {
    setBusy(true);
    setError(null);
    try {
      await updateGalleryImage(image.id, { alt, caption, tag, order }, replaceFile ?? undefined);
      setReplaceFile(null);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${image.caption}"? This can't be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteGalleryImage(image.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-stone/40 bg-cream p-4">
      <img
        src={imageUrl(image)}
        alt={image.alt}
        className="h-40 w-full rounded-lg object-cover"
      />
      <input
        type="text"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption"
        className="rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm outline-none focus:border-ink"
      />
      <input
        type="text"
        value={alt}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="Alt text"
        className="rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm outline-none focus:border-ink"
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          placeholder="Tag"
          className="rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm outline-none focus:border-ink"
        />
        <input
          type="number"
          value={order}
          onChange={(e) => setOrder(Number(e.target.value))}
          title="Sort order — lower shows first"
          className="rounded-lg border border-stone/50 bg-bg-warm px-2.5 py-1.5 text-sm outline-none focus:border-ink"
        />
      </div>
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
