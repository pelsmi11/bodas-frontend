import { Ban, Check, ChevronLeft, ChevronRight, ExternalLink, ImageOff, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import { usePhotoViewer } from "../hooks";
import type { PhotoViewerProps } from "../interfaces";
import { STATUS_LABEL } from "../utils/constants";
import { formatDate, moderationNote, photoAlt, uploaderLabel } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";

export const PhotoViewer = (props: PhotoViewerProps) => {
  const {
    photo,
    position,
    total,
    marked,
    busy,
    broken,
    hasPrevious,
    hasNext,
    onMark,
    onApprove,
    onReject,
    onRemove,
    onBlock,
    onImageError,
    onClose,
    onPrevious,
    onNext,
  } = props;
  const { dialogRef, onKeyDown, onBackdropClick, onCancel } = usePhotoViewer(props);
  const note = moderationNote(photo);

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
          <div className="min-w-0">
            <p>
              {position} de {total}, {STATUS_LABEL[photo.status].toLowerCase()}
              <span className="block text-muted-foreground">
                {uploaderLabel(photo) ?? "Un invitado"}, {formatDate(photo.uploadedAt)}
              </span>
            </p>
            {/* Keyed: a pending question must never carry over to another photo. */}
            {onBlock && (
              <ConfirmButton
                key={photo.id}
                variant="ghost"
                size="sm"
                className="-ml-2 mt-1 h-9 px-2 text-muted-foreground"
                disabled={busy}
                question="¿Bloquear ese dispositivo?"
                onConfirm={onBlock}
              >
                <Ban aria-hidden="true" /> Bloquear a quien la subió
              </ConfirmButton>
            )}
          </div>
          <AdminButton variant="ghost" className="w-11 px-0" aria-label="Cerrar" onClick={onClose}>
            <X aria-hidden="true" />
          </AdminButton>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center px-4" onClick={onBackdropClick}>
          {broken ? (
            <p className="flex flex-col items-center gap-2 text-muted-foreground">
              <ImageOff className="size-8" aria-hidden="true" />
              No se pudo cargar la imagen.
            </p>
          ) : (
            <motion.img
              key={photo.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              src={photo.imageUrl}
              alt={photoAlt(photo)}
              onError={onImageError}
              className="max-h-full max-w-full rounded-xl object-contain shadow-petal"
            />
          )}
        </div>
        {note && <p className="px-4 pt-2 text-center text-sm text-muted-foreground">{note}</p>}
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
