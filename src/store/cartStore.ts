import { create } from "zustand";
import { clampQuantity } from "../services/products";
import type { CartLine, Product } from "../types";

type CartState = {
  lines: CartLine[];
  addItem: (product: Product) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  reset: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  lines: [],
  addItem: (product) =>
    set((state) => {
      const existing = state.lines.find((line) => line.product.id === product.id);
      if (existing) {
        return {
          lines: state.lines.map((line) =>
            line.product.id === product.id
              ? { ...line, quantity: clampQuantity(line.quantity + 1) }
              : line,
          ),
        };
      }
      return { lines: [...state.lines, { product, quantity: 1 }] };
    }),
  setQuantity: (productId, quantity) =>
    set((state) => {
      if (!Number.isFinite(quantity)) return state;
      const nextQuantity = clampQuantity(quantity);
      if (!state.lines.some((line) => line.product.id === productId)) return state;
      return {
        lines: state.lines.map((line) =>
          line.product.id === productId ? { ...line, quantity: nextQuantity } : line,
        ),
      };
    }),
  removeItem: (productId) =>
    set((state) => ({
      lines: state.lines.filter((line) => line.product.id !== productId),
    })),
  reset: () => set({ lines: [] }),
}));

export const selectTotalQuantity = (state: CartState): number =>
  state.lines.reduce((sum, line) => sum + line.quantity, 0);

export const selectTotalPrice = (state: CartState): number =>
  state.lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
