import { create } from "zustand";
import type { Toast, ToastTone } from "../types";

export const TOAST_DURATION_MS = 3000;
export const MAX_TOASTS = 5;

type NotificationState = {
  toasts: Toast[];
  notify: (input: { message: string; tone?: ToastTone }) => void;
  dismiss: (id: string) => void;
  reset: () => void;
};

let nextToastId = 0;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const isFocusInsideToast = (id: string): boolean => {
  if (typeof document === "undefined") return false;
  const active = document.activeElement;
  return active instanceof Element && active.closest(`[data-toast-id="${id}"]`) !== null;
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
  toasts: [],
  notify: ({ message, tone = "info" }) => {
    const id = `toast-${++nextToastId}`;
    const scheduleDismiss = () => {
      const timer = setTimeout(() => {
        // Never remove a toast while its dismiss button holds keyboard focus.
        if (isFocusInsideToast(id)) {
          scheduleDismiss();
          return;
        }
        get().dismiss(id);
      }, TOAST_DURATION_MS);
      timers.set(id, timer);
    };
    scheduleDismiss();

    set((state) => {
      const next = [...state.toasts, { id, message, tone }];
      while (next.length > MAX_TOASTS) {
        const evicted = next.shift();
        if (evicted) {
          clearTimeout(timers.get(evicted.id));
          timers.delete(evicted.id);
        }
      }
      return { toasts: next };
    });
  },
  dismiss: (id) => {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },
  reset: () => {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    set({ toasts: [] });
  },
}));
