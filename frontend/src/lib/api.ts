const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** Fetch wrapper with a short timeout — used for the one-time calculator
 * pricing fetch on page load. Throws on any failure (network, timeout,
 * non-2xx, missing API_URL) so callers can fall back to static data. */
export async function apiFetch<T>(path: string, timeoutMs = 4000): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}${path}`, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Request to ${path} failed with status ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
