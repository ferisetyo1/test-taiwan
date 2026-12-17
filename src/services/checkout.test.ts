import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHECKOUT_DELAY_MS,
  CheckoutError,
  checkoutErrorMessage,
  submitCheckout,
} from "./checkout";

describe("submitCheckout", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("rejects an empty cart with empty_cart", async () => {
    await expect(submitCheckout({ totalQuantity: 0, totalPrice: 0 })).rejects.toMatchObject({
      name: "CheckoutError",
      code: "empty_cart",
    });
  });

  it("rejects when offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    await expect(submitCheckout({ totalQuantity: 2, totalPrice: 5998 })).rejects.toMatchObject({
      name: "CheckoutError",
      code: "offline",
    });
  });

  it("rejects with AbortError when aborted", async () => {
    const controller = new AbortController();
    const promise = submitCheckout({ totalQuantity: 1, totalPrice: 899 }, controller.signal);
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: "AbortError" });
  });

  it("resolves with an order id after the simulated latency", async () => {
    const promise = submitCheckout({ totalQuantity: 2, totalPrice: 5998 });
    await vi.advanceTimersByTimeAsync(CHECKOUT_DELAY_MS);
    const result = await promise;
    expect(result.orderId).toMatch(/^ORD-[0-9A-Z]+$/);
  });

  it("coalesces concurrent calls into one order", async () => {
    const first = submitCheckout({ totalQuantity: 2, totalPrice: 5998 });
    const second = submitCheckout({ totalQuantity: 2, totalPrice: 5998 });
    expect(second).toBe(first);
    await vi.advanceTimersByTimeAsync(CHECKOUT_DELAY_MS);
    const [a, b] = await Promise.all([first, second]);
    expect(a.orderId).toBe(b.orderId);
  });

  it("rejects only the caller whose own signal aborts", async () => {
    const controller = new AbortController();
    const first = submitCheckout({ totalQuantity: 2, totalPrice: 5998 }, controller.signal);
    const second = submitCheckout({ totalQuantity: 2, totalPrice: 5998 });
    const rejected = expect(first).rejects.toMatchObject({ name: "AbortError" });

    controller.abort();
    await rejected;
    await vi.advanceTimersByTimeAsync(CHECKOUT_DELAY_MS);
    await expect(second).resolves.toMatchObject({ orderId: expect.stringMatching(/^ORD-/) });
  });

  it("cancels the flight when the only signal-bound caller aborts", async () => {
    const controller = new AbortController();
    const first = submitCheckout({ totalQuantity: 1, totalPrice: 899 }, controller.signal);
    const rejected = expect(first).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    await rejected;

    // The aborted flight is discarded, so the next call starts a fresh order.
    const next = submitCheckout({ totalQuantity: 1, totalPrice: 899 });
    await vi.advanceTimersByTimeAsync(CHECKOUT_DELAY_MS);
    await expect(next).resolves.toMatchObject({ orderId: expect.stringMatching(/^ORD-/) });
  });

  it("maps error codes to zh-TW reasons", () => {
    expect(checkoutErrorMessage("empty_cart")).toBe("購物車是空的");
    expect(checkoutErrorMessage("offline")).toBe("目前無法連線，請檢查網路後重試");
    expect(checkoutErrorMessage("something_else")).toBe("發生未知錯誤，請稍後再試");
    expect(new CheckoutError("offline").code).toBe("offline");
  });
});
