import { useNotificationStore } from "../store/notificationStore";
import styles from "./ToastRegion.module.css";

export function ToastRegion() {
  const toasts = useNotificationStore((state) => state.toasts);
  const dismiss = useNotificationStore((state) => state.dismiss);

  return (
    <div
      className={styles.region}
      role="status"
      aria-live="polite"
      aria-atomic="false"
      aria-label="通知"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className={`${styles.toast} ${styles[toast.tone]}`}>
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
}
