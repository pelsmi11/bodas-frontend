import { Check, ChevronLeft, ChevronRight, ExternalLink, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import { usePhotoViewer } from "../hooks";
import type { PhotoViewerProps } from "../interfaces";
import { STATUS_LABEL } from "../utils/constants";
import { formatDate, photoAlt } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";

export const PhotoViewer = (props: PhotoViewerProps) => {
  const {
    photo,
    position,
    total,
    marked,
    busy,
    hasPrevious,
    hasNext,
    onMark,
    onApprove,
    onReject,
    onRemove,
    onClose,
    onPrevious,
    onNext,
  } = props;
  const { dialogRef, onKeyDown, onBackdropClick, onCancel } = usePhotoViewer(props);

  return (
    <dialog
      ref={dialogRef}
      aria-label={photoAlt(photo)}
      onKeyDown={onKeyDown}
      onCancel={onCancel}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-background/90 p-0 text-foreground backdrop-blur-xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-2 text-sm">
          <p>
            {position} de {total}, {STATUS_LABEL[photo.status].toLowerCase()}
            <span className="block text-muted-foreground">
              {photo.userName ?? "Un invitado"}, {formatDate(photo.uploadedAt)}
            </span>
          </p>
          <AdminButton variant="ghost" className="w-11 px-0" aria-label="Cerrar" onClick={onClose}>
            <X aria-hidden="true" />
          </AdminButton>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center px-4" onClick={onBackdropClick}>
          <motion.img
            key={photo.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            src={photo.imageUrl}
            alt={photoAlt(photo)}
            className="max-h-full max-w-full rounded-xl object-contain shadow-petal"
          />
        </div>
        {photo.moderationDetails?.reason && (
          <p className="px-4 pt-2 text-center text-sm text-muted-foreground">
            {photo.moderationDetails.reason}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 px-4 pt-3">
          <AdminButton
            variant="outline"
            className="w-11 px-0"
            aria-label="Foto anterior"
            disabled={!hasPrevious}
            onClick={onPrevious}
          >
            <ChevronLeft aria-hidden="true" />
          </AdminButton>
          <AdminButton variant={marked ? "default" : "secondary"} aria-pressed={marked} onClick={onMark}>
            <Check aria-hidden="true" /> {marked ? "Marcada" : "Marcar"}
          </AdminButton>
          <AdminButton
            variant="outline"
            className="w-11 px-0"
            aria-label="Foto siguiente"
            disabled={!hasNext}
            onClick={onNext}
          >
            <ChevronRight aria-hidden="true" />
          </AdminButton>
          <a
            href={photo.imageUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir original en otra pestaña"
            className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
        {/* Keyed: a pending "¿Borrar?" must never carry over to another photo. */}
        <div
          key={photo.id}
          className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2"
        >
          <AdminButton className="px-2" disabled={busy || photo.status === "APPROVED"} onClick={onApprove}>
            <Check aria-hidden="true" /> Aprobar
          </AdminButton>
          <AdminButton
            className="px-2"
            variant="secondary"
            disabled={busy || photo.status === "REJECTED"}
            onClick={onReject}
          >
            <X aria-hidden="true" /> Rechazar
          </AdminButton>
          <ConfirmButton className="px-2" disabled={busy} question="¿Borrar?" onConfirm={onRemove}>
            <Trash2 aria-hidden="true" /> Borrar
          </ConfirmButton>
        </div>
      </div>
      {/* The modal hides the page's own toasts. */}
      <Toaster theme="light" position="top-center" />
    </dialog>
  );
};
