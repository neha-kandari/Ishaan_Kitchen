import { useEffect, useState } from "react";
import { getSettings, putSettings } from "../lib/api";
import type { CalculatorSettings } from "../types";
import AdminLayout from "../components/AdminLayout";
import { inputClass } from "../components/RowCard";

export default function SettingsPage() {
  const [settings, setSettings] = useState<CalculatorSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .catch((err) => setStatus({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  const errors: string[] = [];
  if (settings) {
    if (!settings.showroomAddress.trim()) errors.push("Showroom address is required.");
    if (settings.showroomPhones.length === 0) errors.push("At least one showroom phone is required.");
    if (settings.showroomPhones.some((p) => !p.name.trim() || !p.phone.trim())) {
      errors.push("Every showroom phone needs a name and number.");
    }
  }

  const onSave = async () => {
    if (!settings || errors.length > 0) return;
    setSaving(true);
    setStatus(null);
    try {
      const saved = await putSettings(settings);
      setSettings(saved);
      setStatus({ type: "ok", text: "Saved." });
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Site Settings" subtitle="Calculator">
      {loading && <p className="text-sm text-stone-text">Loading…</p>}

      {!loading && settings && (
        <div className="mx-auto flex max-w-3xl flex-col gap-10">
          <section>
            <h2 className="mb-1 font-serif text-xl font-light text-ink">Showroom</h2>
            <p className="mb-4 text-sm text-stone-text">
              Shown to a customer on the final "Result" step of both calculators.
            </p>
            <div className="flex flex-col gap-4 rounded-xl border border-stone/40 bg-cream p-5">
              <label className="flex flex-col gap-1.5 text-sm text-ink">
                Address
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settings.showroomAddress}
                  onChange={(e) => setSettings({ ...settings, showroomAddress: e.target.value })}
                />
              </label>

              <div className="flex flex-col gap-2">
                <span className="text-sm text-ink">Phone numbers</span>
                {settings.showroomPhones.map((p, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className={`flex-1 ${inputClass}`}
                      placeholder="Name"
                      value={p.name}
                      onChange={(e) => {
                        const showroomPhones = [...settings.showroomPhones];
                        showroomPhones[i] = { ...p, name: e.target.value };
                        setSettings({ ...settings, showroomPhones });
                      }}
                    />
                    <input
                      className={`w-44 ${inputClass}`}
                      placeholder="Phone"
                      value={p.phone}
                      onChange={(e) => {
                        const showroomPhones = [...settings.showroomPhones];
                        showroomPhones[i] = { ...p, phone: e.target.value };
                        setSettings({ ...settings, showroomPhones });
                      }}
                    />
                    <button
                      type="button"
                      className="px-2 text-xs font-medium text-red-600/80 hover:text-red-700"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          showroomPhones: settings.showroomPhones.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="mt-1 self-start text-sm font-medium text-stone-text hover:text-ink"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      showroomPhones: [...settings.showroomPhones, { name: "", phone: "" }],
                    })
                  }
                >
                  + Add phone number
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm text-ink">Showroom photo URLs</span>
                {settings.showroomImages.map((url, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className={`flex-1 ${inputClass}`}
                      placeholder="https://…"
                      value={url}
                      onChange={(e) => {
                        const showroomImages = [...settings.showroomImages];
                        showroomImages[i] = e.target.value;
                        setSettings({ ...settings, showroomImages });
                      }}
                    />
                    <button
                      type="button"
                      className="px-2 text-xs font-medium text-red-600/80 hover:text-red-700"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          showroomImages: settings.showroomImages.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="mt-1 self-start text-sm font-medium text-stone-text hover:text-ink"
                  onClick={() =>
                    setSettings({ ...settings, showroomImages: [...settings.showroomImages, ""] })
                  }
                >
                  + Add photo URL
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-1 font-serif text-xl font-light text-ink">Notes & Disclaimers</h2>
            <p className="mb-4 text-sm text-stone-text">
              Shown alongside the final price on both calculators.
            </p>
            <div className="flex flex-col gap-4 rounded-xl border border-stone/40 bg-cream p-5">
              <label className="flex flex-col gap-1.5 text-sm text-ink">
                Warranty note
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settings.warrantyNote}
                  onChange={(e) => setSettings({ ...settings, warrantyNote: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-ink">
                Inclusions note
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settings.inclusionsNote}
                  onChange={(e) => setSettings({ ...settings, inclusionsNote: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-ink">
                Kitchen exclusions note
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settings.kitchenExclusionsNote}
                  onChange={(e) =>
                    setSettings({ ...settings, kitchenExclusionsNote: e.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-ink">
                Wardrobe exclusions note
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settings.wardrobeExclusionsNote}
                  onChange={(e) =>
                    setSettings({ ...settings, wardrobeExclusionsNote: e.target.value })
                  }
                />
              </label>
            </div>
          </section>

          <div className="sticky bottom-0 -mx-8 border-t border-stone/40 bg-cream/95 px-8 py-4 backdrop-blur-sm">
            {errors.length > 0 && (
              <ul className="mb-3 list-disc pl-5 text-sm text-red-600">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
            {status && (
              <p className={`mb-3 text-sm ${status.type === "ok" ? "text-green-700" : "text-red-600"}`}>
                {status.text}
              </p>
            )}
            <button
              type="button"
              disabled={saving || errors.length > 0}
              onClick={onSave}
              className="rounded-lg bg-ink px-6 py-2.5 text-sm font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
