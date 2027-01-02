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

/** POST wrapper for the one-off lead submission on the calculator's final
 * step. Same short timeout/throw-on-failure contract as apiFetch, but the
 * caller treats a failed submit as non-fatal — the price reveal still
 * happens even if the lead couldn't be saved.
 *
 * `keepalive: true` is load-bearing: this call fires right as the page
 * opens a WhatsApp handoff, which on phones backgrounds or unloads the tab
 * almost immediately (switching to the WhatsApp app). Without `keepalive`,
 * the browser was silently killing this request mid-flight before it ever
 * reached the backend — no lead saved, no email sent, no error either,
 * since there was nothing left running to catch one. `keepalive` lets the
 * browser finish the request after the page itself is gone. */
export async function apiPost<T>(path: string, body: unknown, timeoutMs = 4000): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
      keepalive: true,
    });
    if (!res.ok) {
      throw new Error(`Request to ${path} failed with status ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
