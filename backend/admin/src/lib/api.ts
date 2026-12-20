import type {
  CalculatorKind,
  CalculatorSettings,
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
