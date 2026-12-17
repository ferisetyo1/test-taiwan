import { beforeEach, describe, expect, it } from "vitest";
import { selectTotalPrice, selectTotalQuantity, useCartStore } from "./cartStore";
import type { Product } from "../types";

const earphones: Product = {
  id: 1,
  name: "無線藍牙耳機",
  category: "音訊",
  price: 2999,
  glyph: "🎧",
};
const watch: Product = {
  id: 2,
  name: "智慧手錶",
  category: "穿戴",
  price: 8999,
  glyph: "⌚",
};
const mouse: Product = {
  id: 4,
  name: "無線滑鼠",
  category: "周邊",
  price: 899,
  glyph: "🖱️",
};

describe("cart store", () => {
  beforeEach(() => useCartStore.getState().reset());

  it("merges repeated adds into one line and totals quantities across lines", () => {
    const { addItem } = useCartStore.getState();
    addItem(earphones);
    addItem(earphones);
    addItem(mouse);
    addItem(mouse);
    addItem(mouse);

    const state = useCartStore.getState();
    expect(state.lines).toHaveLength(2);
    expect(state.lines.map((l) => [l.product.id, l.quantity])).toEqual([
      [1, 2],
      [4, 3],
    ]);
    expect(selectTotalQuantity(state)).toBe(5);
    expect(selectTotalPrice(state)).toBe(2 * 2999 + 3 * 899);
    expect(typeof selectTotalQuantity(state)).toBe("number");
    expect(typeof selectTotalPrice(state)).toBe("number");
  });

  it("updates only the targeted line and clamps finite values", () => {
    const { addItem, setQuantity } = useCartStore.getState();
    addItem(earphones);
    addItem(watch);

    setQuantity(1, 12);
    expect(useCartStore.getState().lines.map((l) => l.quantity)).toEqual([12, 1]);

    setQuantity(1, 0);
    expect(useCartStore.getState().lines[0].quantity).toBe(1);

    setQuantity(1, -3);
    expect(useCartStore.getState().lines[0].quantity).toBe(1);

    setQuantity(1, 100);
    expect(useCartStore.getState().lines[0].quantity).toBe(99);

    setQuantity(1, 2.5);
    expect(useCartStore.getState().lines[0].quantity).toBe(2);

    setQuantity(2, Number.NaN);
    expect(useCartStore.getState().lines[1].quantity).toBe(1);

    setQuantity(2, Number.POSITIVE_INFINITY);
    expect(useCartStore.getState().lines[1].quantity).toBe(1);

    setQuantity(999, 5);
    expect(useCartStore.getState().lines.map((l) => l.product.id)).toEqual([1, 2]);
  });

  it("caps addItem at 99", () => {
    const { addItem, setQuantity } = useCartStore.getState();
    addItem(earphones);
    setQuantity(1, 99);
    addItem(earphones);
    expect(useCartStore.getState().lines[0].quantity).toBe(99);
  });

  it("removes a single line and resets the cart", () => {
    const { addItem, removeItem, reset } = useCartStore.getState();
    addItem(earphones);
    addItem(mouse);
    removeItem(1);
    expect(useCartStore.getState().lines.map((l) => l.product.id)).toEqual([4]);
    reset();
    expect(useCartStore.getState().lines).toEqual([]);
    expect(selectTotalQuantity(useCartStore.getState())).toBe(0);
    expect(selectTotalPrice(useCartStore.getState())).toBe(0);
  });
});
