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

type Flight = {
  promise: Promise<{ orderId: string }>;
  cancel: () => void;
  /** Callers with their own AbortSignal still waiting on this flight. */
  activeSignals: number;
  /** True once a caller without a signal shares this flight (abort cannot cancel it). */
  pinned: boolean;
};

let inFlight: Flight | null = null;
const abortError = () => new DOMException("Aborted", "AbortError");

function startFlight(): Flight {
  let timer: ReturnType<typeof setTimeout>;
  let resolveOrder!: (value: { orderId: string }) => void;
  const promise = new Promise<{ orderId: string }>((resolve) => {
    resolveOrder = resolve;
  });
  const flight: Flight = {
    promise,
    activeSignals: 0,
    pinned: false,
    cancel: () => {
      clearTimeout(timer);
      if (inFlight === flight) inFlight = null;
    },
  };
  timer = setTimeout(() => {
    if (inFlight === flight) inFlight = null;
    resolveOrder({ orderId: `ORD-${Date.now().toString(36).toUpperCase()}` });
  }, CHECKOUT_DELAY_MS);
  return flight;
}

function waitForFlight(flight: Flight, signal: AbortSignal): Promise<{ orderId: string }> {
  return new Promise((resolve, reject) => {
    let released = false;
    const releaseSignal = () => {
      if (released) return;
      released = true;
      flight.activeSignals -= 1;
    };
    const onAbort = () => {
      signal.removeEventListener("abort", onAbort);
      releaseSignal();
      if (flight.activeSignals === 0 && !flight.pinned) flight.cancel();
      reject(abortError());
    };
    flight.activeSignals += 1;
    signal.addEventListener("abort", onAbort, { once: true });
    flight.promise.then((value) => {
      signal.removeEventListener("abort", onAbort);
      releaseSignal();
      resolve(value);
    });
  });
}

/**
 * Simulated checkout. Single-flight: concurrent calls share one in-flight
 * order so double activation can only create one order. A caller's AbortSignal
 * rejects only that caller; the flight is cancelled when no pinned (signal-less)
 * caller remains and every signal-bound caller has aborted.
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
    return Promise.reject(abortError());
  }
  if (!inFlight) inFlight = startFlight();
  const flight = inFlight;
  if (!signal) {
    flight.pinned = true;
    return flight.promise;
  }
  return waitForFlight(flight, signal);
}
