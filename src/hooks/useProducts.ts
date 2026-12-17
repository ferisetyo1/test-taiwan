import { useCallback, useEffect, useState } from "react";
import { fetchProducts } from "../services/products";
import type { Product } from "../types";

export type ProductsStatus = "loading" | "success" | "error";

type ProductsState = {
  products: Product[];
  status: ProductsStatus;
  error: string | null;
};

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

export function useProducts() {
  const [state, setState] = useState<ProductsState>({
    products: [],
    status: "loading",
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({ products: [], status: "loading", error: null });

    fetchProducts(controller.signal)
      .then((products) => {
        if (!active) return;
        setState({ products, status: "success", error: null });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted || isAbortError(error)) return;
        setState({
          products: [],
          status: "error",
          error: error instanceof Error ? error.message : String(error),
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, reload };
}
