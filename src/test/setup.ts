import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { useCartStore } from "../store/cartStore";
import { useNotificationStore } from "../store/notificationStore";

// jsdom does not implement the native dialog methods; this shim only toggles
// the open attribute (see spec.md "Dialog test contract"). Real focus trap,
// inertness, and Escape behavior are verified in the stage-8 browser checklist.
if (typeof HTMLDialogElement !== "undefined") {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
    showModal?: () => void;
    close?: () => void;
  };
  if (typeof proto.showModal !== "function") {
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
  }
  if (typeof proto.close !== "function") {
    proto.close = function close(this: HTMLDialogElement) {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  }
}

afterEach(() => {
  cleanup();
  useNotificationStore.getState().reset();
  useCartStore.getState().reset();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
