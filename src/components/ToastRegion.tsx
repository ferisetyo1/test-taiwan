import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNotificationStore } from "../store/notificationStore";
import styles from "./ToastRegion.module.css";

export function ToastRegion() {
  const toasts = useNotificationStore((state) => state.toasts);
  const dismiss = useNotificationStore((state) => state.dismiss);
  const [host, setHost] = useState<HTMLElement | null>(null);

  // A modal <dialog> makes the rest of the document inert and paints above it,
  // so toasts raised while a dialog is open (e.g. line removal in the cart
  // drawer) must be portaled inside the topmost open dialog to stay visible
  // and interactive. With no dialog open the region renders in place.
  useLayoutEffect(() => {
    const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
    const next = dialogs[dialogs.length - 1] ?? null;
    setHost((previous) => (previous === next ? previous : next));
  });

  const content = (
    <div
      className={styles.region}
      role="status"
      aria-live="polite"
      aria-atomic="false"
      aria-label="通知"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-toast-id={toast.id}
          className={`${styles.toast} ${styles[toast.tone]}`}
        >
          <span className={styles.message}>{toast.message}</span>
          <button
            type="button"
            className={styles.close}
            onClick={() => dismiss(toast.id)}
            aria-label={`關閉通知：${toast.message}`}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );

  return host ? createPortal(content, host) : content;
}
