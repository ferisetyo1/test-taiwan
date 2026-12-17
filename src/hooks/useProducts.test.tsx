import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as productsModule from "../services/products";
import type { Product } from "../types";
import { useProducts } from "./useProducts";

const sample: Product[] = [
  { id: 1, name: "無線藍牙耳機", category: "音訊", price: 2999, glyph: "🎧" },
  { id: 2, name: "智慧手錶", category: "穿戴", price: 8999, glyph: "⌚" },
];

const abortError = () => new DOMException("Aborted", "AbortError");

describe("useProducts", () => {
  it("aborts an in-flight load on unmount and ignores the abort rejection", async () => {
    let capturedSignal: AbortSignal | undefined;
    vi.spyOn(productsModule, "fetchProducts").mockImplementation((signal) => {
      capturedSignal = signal;
      return new Promise((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(abortError()), { once: true });
      });
    });

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useProducts());
    expect(result.current.status).toBe("loading");
    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
    await act(async () => {});
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("starts a fresh request on reload and loads products on success", async () => {
    const signals: Array<AbortSignal | undefined> = [];
    let resolveFirst!: (products: Product[]) => void;
    vi.spyOn(productsModule, "fetchProducts")
      .mockImplementationOnce((signal) => {
        signals.push(signal);
        return new Promise<Product[]>((resolve) => {
          resolveFirst = resolve;
        });
      })
      .mockImplementationOnce((signal) => {
        signals.push(signal);
        return Promise.resolve(sample);
      });

    const { result, unmount } = renderHook(() => useProducts());
    await act(async () => {
      resolveFirst(sample.slice(0, 1));
    });
    expect(result.current.status).toBe("success");
    expect(result.current.products).toHaveLength(1);

    act(() => result.current.reload());
    expect(result.current.status).toBe("loading");
    expect(signals).toHaveLength(2);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);

    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.products).toHaveLength(2);

    unmount();
    expect(signals[1]?.aborted).toBe(true);
  });
});
