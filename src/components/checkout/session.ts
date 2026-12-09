/** The checkout token lives only in this tab's sessionStorage, never in a URL. */
const key = (orderId: string) => `pxd-checkout:${orderId}`;

export function saveCheckout(orderId: string, token: string) {
  try { sessionStorage.setItem(key(orderId), token); } catch {}
}

export function loadCheckout(orderId: string): string | null {
  try { return sessionStorage.getItem(key(orderId)); } catch { return null; }
}

export async function postJson<T = unknown>(url: string, body: unknown): Promise<{ status: number; data: T | null }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (!res) return { status: 0, data: null };
  return { status: res.status, data: (await res.json().catch(() => null)) as T | null };
}
