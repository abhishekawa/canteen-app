// Remembers, in this browser only, which orders were placed from it.
// Real accounts (a later phase) will list your orders on any device.

const KEY = "smart-canteen-my-orders-v1";
const MAX_REMEMBERED = 50;

export function getMyOrderIds(): string[] {
  try {
    const text = window.localStorage.getItem(KEY);
    if (!text) return [];

    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) return [];

    return data
      .filter(
        (item): item is string =>
          typeof item === "string" && item.length > 0 && item.length <= 64,
      )
      .slice(0, MAX_REMEMBERED);
  } catch {
    return [];
  }
}

export function rememberOrderId(id: string): void {
  try {
    const ids = getMyOrderIds().filter((existing) => existing !== id);
    ids.unshift(id);
    window.localStorage.setItem(
      KEY,
      JSON.stringify(ids.slice(0, MAX_REMEMBERED)),
    );
  } catch {
    // If storage is blocked, the order still exists and its page still works.
  }
}

// An id for ONE checkout attempt, so a double click cannot place two orders.
// crypto.randomUUID only exists on secure pages (https or localhost), so there is
// a fallback for opening the site from a phone by its network address.
export function makeRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}