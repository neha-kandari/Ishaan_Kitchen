import type {
  CalculatorKind,
  CalculatorSettings,
  Fixture,
  FixtureKind,
  GalleryImage,
  GalleryKind,
  KitchenPricingConfig,
  Lead,
  PricingConfig,
  WardrobePricingConfig,
} from "../types";
import { clearToken, getToken } from "./auth";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (res.status === 401) {
    clearToken();
    window.location.href = "/admin/login";
    throw new ApiError(401, "Unauthorized");
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  }

  return body as T;
}

export function login(username: string, password: string) {
  return request<{ token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function getAdminPricing(kind: CalculatorKind) {
  return request<PricingConfig>(`/api/admin/pricing/${kind}`);
}

export function putAdminPricing(
  kind: "kitchen",
  config: Omit<KitchenPricingConfig, "kind">
): Promise<KitchenPricingConfig>;
export function putAdminPricing(
  kind: "wardrobe",
  config: Omit<WardrobePricingConfig, "kind">
): Promise<WardrobePricingConfig>;
export function putAdminPricing(kind: CalculatorKind, config: Record<string, unknown>) {
  return request<PricingConfig>(`/api/admin/pricing/${kind}`, {
    method: "PUT",
    body: JSON.stringify(config),
  });
}

export function getSettings() {
  return request<CalculatorSettings>("/api/admin/settings");
}

export function putSettings(settings: CalculatorSettings) {
  return request<CalculatorSettings>("/api/admin/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export function getLeads() {
  return request<Lead[]>("/api/admin/leads");
}

// Multipart requests skip the JSON Content-Type header — the browser sets
// its own, with the multipart boundary — but share the same auth/401 logic.
async function requestForm<T>(
  path: string,
  method: "POST" | "PUT",
  form: FormData
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });

  if (res.status === 401) {
    clearToken();
    window.location.href = "/admin/login";
    throw new ApiError(401, "Unauthorized");
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  }

  return body as T;
}

export function getAdminGallery(kind: GalleryKind) {
  return request<GalleryImage[]>(`/api/admin/gallery?kind=${kind}`);
}

export function createGalleryImage(
  kind: GalleryKind,
  file: File,
  fields: { alt: string; caption: string; tag: string }
) {
  const form = new FormData();
  form.append("kind", kind);
  form.append("file", file);
  form.append("alt", fields.alt);
  form.append("caption", fields.caption);
  form.append("tag", fields.tag);
  return requestForm<GalleryImage>("/api/admin/gallery", "POST", form);
}

export function updateGalleryImage(
  id: string,
  fields: Partial<{ alt: string; caption: string; tag: string; order: number; archived: boolean }>,
  file?: File
) {
  const form = new FormData();
  if (file) form.append("file", file);
  if (fields.alt !== undefined) form.append("alt", fields.alt);
  if (fields.caption !== undefined) form.append("caption", fields.caption);
  if (fields.tag !== undefined) form.append("tag", fields.tag);
  if (fields.order !== undefined) form.append("order", String(fields.order));
  if (fields.archived !== undefined) form.append("archived", String(fields.archived));
  return requestForm<GalleryImage>(`/api/admin/gallery/${id}`, "PUT", form);
}

export async function deleteGalleryImage(id: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/admin/gallery/${id}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (res.status === 401) {
    clearToken();
    window.location.href = "/admin/login";
    throw new ApiError(401, "Unauthorized");
  }
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  }
}

export function getAdminFixtures(kind: FixtureKind) {
  return request<Fixture[]>(`/api/admin/fixtures?kind=${kind}`);
}

export function createFixture(
  kind: FixtureKind,
  file: File,
  fields: { categorySlug: string; categoryLabel: string; categoryBlurb: string; alt: string }
) {
  const form = new FormData();
  form.append("kind", kind);
  form.append("file", file);
  form.append("categorySlug", fields.categorySlug);
  form.append("categoryLabel", fields.categoryLabel);
  form.append("categoryBlurb", fields.categoryBlurb);
  form.append("alt", fields.alt);
  return requestForm<Fixture>("/api/admin/fixtures", "POST", form);
}

export function updateFixture(
  id: string,
  fields: Partial<{ alt: string; order: number; archived: boolean }>,
  file?: File
) {
  const form = new FormData();
  if (file) form.append("file", file);
  if (fields.alt !== undefined) form.append("alt", fields.alt);
  if (fields.order !== undefined) form.append("order", String(fields.order));
  if (fields.archived !== undefined) form.append("archived", String(fields.archived));
  return requestForm<Fixture>(`/api/admin/fixtures/${id}`, "PUT", form);
}

export function updateFixtureCategory(
  kind: FixtureKind,
  slug: string,
  fields: Partial<{ categoryLabel: string; categoryBlurb: string; categoryOrder: number }>
) {
  return request<{ updated: number }>(`/api/admin/fixtures/category/${kind}/${slug}`, {
    method: "PUT",
    body: JSON.stringify(fields),
  });
}

export async function deleteFixture(id: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/admin/fixtures/${id}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (res.status === 401) {
    clearToken();
    window.location.href = "/admin/login";
    throw new ApiError(401, "Unauthorized");
  }
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  }
}
