import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PRODUCTS_DELAY_MS,
  clampQuantity,
  fetchProducts,
  filterProducts,
  formatPrice,
  isCommittableQuantityDraft,
  parseQuantityInput,
} from "./products";
import type { Product } from "../types";

const sample: Product[] = [
  { id: 1, name: "無線藍牙耳機", category: "音訊", price: 2999, glyph: "🎧" },
  { id: 4, name: "無線滑鼠", category: "周邊", price: 899, glyph: "🖱️" },
  { id: 7, name: "USB隨身碟", category: "儲存", price: 599, glyph: "💾" },
];

describe("fetchProducts", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("resolves the eight legacy products after the simulated latency", async () => {
    const promise = fetchProducts();
    await vi.advanceTimersByTimeAsync(PRODUCTS_DELAY_MS - 1);
    let settled = false;
    void promise.then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    const products = await promise;
    expect(products).toHaveLength(8);
    expect(products.map((p) => [p.id, p.name, p.price])).toEqual([
      [1, "無線藍牙耳機", 2999],
      [2, "智慧手錶", 8999],
      [3, "便攜式充電器", 1299],
      [4, "無線滑鼠", 899],
      [5, "機械鍵盤", 3999],
      [6, "網路攝影機", 2199],
      [7, "USB隨身碟", 599],
      [8, "桌面擴音器", 1599],
    ]);
  });

  it("rejects with AbortError when aborted before resolution", async () => {
    const controller = new AbortController();
    const promise = fetchProducts(controller.signal);
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("filterProducts", () => {
  it("matches name case-insensitively and trims surrounding whitespace", () => {
    expect(filterProducts(sample, "  usb ").map((p) => p.name)).toEqual(["USB隨身碟"]);
  });

  it("matches category", () => {
    expect(filterProducts(sample, "周邊").map((p) => p.name)).toEqual(["無線滑鼠"]);
  });

  it("returns all products for an empty or whitespace query", () => {
    expect(filterProducts(sample, "")).toHaveLength(3);
    expect(filterProducts(sample, "   ")).toHaveLength(3);
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterProducts(sample, "zzz")).toEqual([]);
  });
});

describe("quantity helpers", () => {
  it("formats TWD prices with the NT$ prefix", () => {
    expect(formatPrice(2999)).toBe("NT$ 2,999");
    expect(formatPrice(899)).toBe("NT$ 899");
  });

  it("clamps finite numbers by truncating then bounding to 1..99", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-3)).toBe(1);
    expect(clampQuantity(2.5)).toBe(2);
    expect(clampQuantity(100)).toBe(99);
    expect(clampQuantity(99)).toBe(99);
    expect(clampQuantity(12)).toBe(12);
  });

  it("only allows whole-number drafts to commit on change", () => {
    expect(isCommittableQuantityDraft("12")).toBe(true);
    expect(isCommittableQuantityDraft("0")).toBe(true);
    expect(isCommittableQuantityDraft("2.5")).toBe(false);
    expect(isCommittableQuantityDraft("-3")).toBe(false);
    expect(isCommittableQuantityDraft("abc")).toBe(false);
    expect(isCommittableQuantityDraft("")).toBe(false);
  });

  it("parses blur drafts to finite numbers or null", () => {
    expect(parseQuantityInput("2.5")).toBe(2.5);
    expect(parseQuantityInput("0")).toBe(0);
    expect(parseQuantityInput("-3")).toBe(-3);
    expect(parseQuantityInput("abc")).toBeNull();
    expect(parseQuantityInput("")).toBeNull();
  });
});
