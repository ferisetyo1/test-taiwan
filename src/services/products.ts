import type { Product } from "../types";

export const PRODUCTS_DELAY_MS = 600;
export const SEARCH_DEBOUNCE_MS = 250;
export const MAX_QUANTITY = 99;

const CATALOG: readonly Product[] = [
  { id: 1, name: "無線藍牙耳機", category: "音訊", price: 2999, glyph: "🎧" },
  { id: 2, name: "智慧手錶", category: "穿戴", price: 8999, glyph: "⌚" },
  { id: 3, name: "便攜式充電器", category: "電源", price: 1299, glyph: "🔋" },
  { id: 4, name: "無線滑鼠", category: "周邊", price: 899, glyph: "🖱️" },
  { id: 5, name: "機械鍵盤", category: "周邊", price: 3999, glyph: "⌨️" },
  { id: 6, name: "網路攝影機", category: "周邊", price: 2199, glyph: "📷" },
  { id: 7, name: "USB隨身碟", category: "儲存", price: 599, glyph: "💾" },
  { id: 8, name: "桌面擴音器", category: "音訊", price: 1599, glyph: "🔊" },
];

const abortError = () => new DOMException("Aborted", "AbortError");

/** Simulated catalog API. Rejects only with AbortError; no production failure hook. */
export function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(CATALOG.map((product) => ({ ...product })));
    }, PRODUCTS_DELAY_MS);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Pure filter: trimmed, case-insensitive substring match on name or category. */
export function filterProducts(products: Product[], query: string): Product[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return products;
  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(needle) ||
      product.category.toLowerCase().includes(needle),
  );
}

const priceFormatter = new Intl.NumberFormat("zh-TW");

export function formatPrice(price: number): string {
  return `NT$ ${priceFormatter.format(price)}`;
}

/** Clamp a finite number to an integer in 1..MAX_QUANTITY (truncates toward zero). */
export function clampQuantity(value: number): number {
  const truncated = Math.trunc(value);
  if (truncated < 1) return 1;
  if (truncated > MAX_QUANTITY) return MAX_QUANTITY;
  return truncated;
}

/** True when a typed draft is a whole non-negative number and may commit on change. */
export function isCommittableQuantityDraft(draft: string): boolean {
  return /^\d+$/.test(draft);
}

/** Parse a blur draft to a finite number, or null when it must revert. */
export function parseQuantityInput(draft: string): number | null {
  if (draft.trim() === "") return null;
  const parsed = Number(draft);
  return Number.isFinite(parsed) ? parsed : null;
}
