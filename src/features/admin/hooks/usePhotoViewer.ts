import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import type { PhotoViewerProps } from "../interfaces";

/** Native modal dialog: the browser provides the focus trap, Escape and focus return. */
export const usePhotoViewer = ({ onClose, onPrevious, onNext }: PhotoViewerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Layout effect: closing before React removes the node returns focus to the photo.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") onPrevious();
    if (event.key === "ArrowRight") onNext();
  };
  const onBackdropClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };
  const onCancel = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    onClose();
  };

  return { dialogRef, onKeyDown, onBackdropClick, onCancel };
};
