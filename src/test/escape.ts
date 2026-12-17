import { fireEvent } from "@testing-library/react";

/** Dispatch the native `cancel` event a browser fires on Escape inside a modal dialog. */
export function pressEscape(dialog: HTMLElement) {
  fireEvent(dialog, new Event("cancel", { bubbles: false, cancelable: true }));
}
