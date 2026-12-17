import { useLayoutEffect, useRef, type MouseEvent } from "react";

/** Native modal dialog, open while mounted; Escape and a click outside the card cancel. */
export const useConfirmDialog = (onClose: () => void) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const onBackdropClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };
  const onCancel = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    onClose();
  };

  return { dialogRef, onBackdropClick, onCancel };
};
