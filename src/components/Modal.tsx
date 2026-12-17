import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  id?: string;
  onClose: () => void;
  dismissible?: boolean;
  labelledBy: string;
  describedBy?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Native <dialog> wrapper. Mounted only while open: showModal() on mount,
 * close() on unmount, focus restored to the previously focused element.
 * jsdom shim limits are documented in spec.md (Dialog test contract).
 */
export function Modal({
  id,
  onClose,
  dismissible = true,
  labelledBy,
  describedBy,
  className,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dismissibleRef = useRef(dismissible);
  dismissibleRef.current = dismissible;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      id={id}
      className={className}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissibleRef.current) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && dismissibleRef.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
