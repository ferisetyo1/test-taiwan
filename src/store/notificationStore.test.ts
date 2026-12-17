import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MAX_TOASTS,
  TOAST_DURATION_MS,
  useNotificationStore,
} from "./notificationStore";

describe("notification store", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useNotificationStore.getState().reset();
  });
  afterEach(() => {
    useNotificationStore.getState().reset();
    vi.useRealTimers();
  });

  it("adds a toast and auto-dismisses it after 3000 ms", async () => {
    useNotificationStore.getState().notify({ message: "已加入購物車：「無線滑鼠」", tone: "success" });
    expect(useNotificationStore.getState().toasts).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS - 1);
    expect(useNotificationStore.getState().toasts).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(useNotificationStore.getState().toasts).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("dismisses immediately and clears its timer", async () => {
    useNotificationStore.getState().notify({ message: "A" });
    useNotificationStore.getState().notify({ message: "B" });
    const firstId = useNotificationStore.getState().toasts[0].id;

    useNotificationStore.getState().dismiss(firstId);
    expect(useNotificationStore.getState().toasts.map((t) => t.message)).toEqual(["B"]);
    expect(vi.getTimerCount()).toBe(1);

    await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS);
    expect(useNotificationStore.getState().toasts).toHaveLength(0);
  });

  it("keeps at most five toasts, dropping the oldest and cancelling its timer", () => {
    for (let i = 1; i <= MAX_TOASTS + 1; i++) {
      useNotificationStore.getState().notify({ message: `toast ${i}` });
    }
    const messages = useNotificationStore.getState().toasts.map((t) => t.message);
    expect(messages).toEqual(["toast 2", "toast 3", "toast 4", "toast 5", "toast 6"]);
    expect(vi.getTimerCount()).toBe(MAX_TOASTS);
  });

  it("does not auto-dismiss a toast while its dismiss button holds focus", async () => {
    useNotificationStore.getState().notify({ message: "A" });
    const id = useNotificationStore.getState().toasts[0].id;
    const button = document.createElement("button");
    button.dataset.toastId = id;
    document.body.appendChild(button);
    button.focus();
    expect(button).toHaveFocus();

    await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS * 2);
    expect(useNotificationStore.getState().toasts).toHaveLength(1);

    button.blur();
    await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS);
    expect(useNotificationStore.getState().toasts).toHaveLength(0);
    button.remove();
  });

  it("reset clears all pending timers and state", async () => {
    for (let i = 0; i < 3; i++) useNotificationStore.getState().notify({ message: `t${i}` });
    useNotificationStore.getState().reset();
    expect(useNotificationStore.getState().toasts).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);

    await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS * 2);
    expect(useNotificationStore.getState().toasts).toEqual([]);
  });
});
