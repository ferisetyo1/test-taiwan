import type { CheckoutErrorCode, CheckoutSummary } from "../types";

export const CHECKOUT_DELAY_MS = 1200;

export class CheckoutError extends Error {
  readonly code: CheckoutErrorCode;
  constructor(code: CheckoutErrorCode, message?: string) {
    super(message ?? code);
    this.name = "CheckoutError";
    this.code = code;
  }
}

export function checkoutErrorMessage(code: string): string {
  switch (code) {
    case "empty_cart":
      return "購物車是空的";
    case "offline":
      return "目前無法連線，請檢查網路後重試";
    default:
      return "發生未知錯誤，請稍後再試";
  }
}

let inFlight: Promise<{ orderId: string }> | null = null;

/**
 * Simulated checkout. Single-flight: concurrent calls share one in-flight
 * promise so double activation can only create one order.
 */
export function submitCheckout(
  summary: CheckoutSummary,
  signal?: AbortSignal,
): Promise<{ orderId: string }> {
  if (summary.totalQuantity <= 0) {
    return Promise.reject(new CheckoutError("empty_cart"));
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return Promise.reject(new CheckoutError("offline"));
  }
  if (signal?.aborted) {
    return Promise.reject(new DOMException("Aborted", "AbortError"));
  }
  if (inFlight) return inFlight;

  const promise = new Promise<{ orderId: string }>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve({ orderId: `ORD-${Date.now().toString(36).toUpperCase()}` });
    }, CHECKOUT_DELAY_MS);
    signal?.addEventListener("abort", onAbort, { once: true });
  });

  const tracked = promise.finally(() => {
    if (inFlight === tracked) inFlight = null;
  });
  inFlight = tracked;
  return tracked;
}
