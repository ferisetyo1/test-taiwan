import type { ReactNode } from "react";
import { Modal } from "./Modal";
import styles from "./ConfirmDialog.module.css";

type ConfirmDialogProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  cancelLabel?: string | null;
  dismissible?: boolean;
  confirmDisabled?: boolean;
  cancelDisabled?: boolean;
  errorMessage?: string | null;
  tone?: "primary" | "danger";
};

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  cancelLabel = "取消",
  dismissible = true,
  confirmDisabled = false,
  cancelDisabled = false,
  errorMessage = null,
  tone = "primary",
}: ConfirmDialogProps) {
  return (
    <Modal
      onClose={onCancel}
      dismissible={dismissible}
      labelledBy="confirm-dialog-title"
      describedBy="confirm-dialog-description"
      className={styles.modal}
    >
      <div className={styles.panel}>
        <h2 id="confirm-dialog-title" className={styles.title}>
          {title}
        </h2>
        <div id="confirm-dialog-description" className={styles.description}>
          {description}
        </div>
        {errorMessage && (
          <p role="alert" className={styles.error}>
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          {cancelLabel !== null && (
            <button
              type="button"
              className={styles.cancel}
              onClick={onCancel}
              disabled={cancelDisabled}
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            className={tone === "danger" ? styles.danger : styles.confirm}
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
