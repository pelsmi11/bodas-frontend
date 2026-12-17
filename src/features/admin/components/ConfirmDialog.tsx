import { useConfirmDialog } from "../hooks";
import type { ConfirmDialogProps } from "../interfaces";
import { AdminButton } from "./AdminButton";

/** Asks before an action whose effect reaches guests and cannot be taken back from the panel. */
export const ConfirmDialog = ({ title, children, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) => {
  const { dialogRef, onBackdropClick, onCancel } = useConfirmDialog(onClose);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-detail"
      onCancel={onCancel}
      onClick={onBackdropClick}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-3xl bg-card p-0 text-foreground shadow-petal backdrop:bg-foreground/40"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-2xl">
          {title}
        </h2>
        <div id="confirm-detail" className="mt-3 text-muted-foreground">
          {children}
        </div>
        {/* "Cancelar" comes first in the DOM, so showModal() focuses it and Enter never confirms by accident. */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AdminButton variant="secondary" onClick={onClose}>
            Cancelar
          </AdminButton>
          <AdminButton variant="destructive" onClick={onConfirm}>
            {confirmLabel}
          </AdminButton>
        </div>
      </div>
    </dialog>
  );
};
