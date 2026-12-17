import { createPortal } from "react-dom";
import { Check, ImageOff, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { usePhotoGallery, usePhotoImages, usePhotoSheet } from "../hooks";
import type { PhotoSheetProps } from "../interfaces";
import { STATUS_LABEL } from "../utils/constants";
import { listItem, moderationNote, photoAlt } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";
import { PhotoViewer } from "./PhotoViewer";

/** Contact sheet: tap a photo to enlarge it, mark with its circle, then decide for all of them at once. */
export const PhotoSheet = ({ eventId, photos, showStatus, onChanged }: PhotoSheetProps) => {
  const sheet = usePhotoSheet(eventId, photos, onChanged);
  const images = usePhotoImages(photos, onChanged);
  const { photo, open, ...viewer } = usePhotoGallery(photos, sheet);

  return (
    <>
      <div className="mb-4 flex justify-end">
        <AdminButton variant="ghost" onClick={sheet.toggleAll}>
          {sheet.allMarked ? "Desmarcar todas" : "Marcar todas"}
        </AdminButton>
      </div>
      <ul className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {photos.map((photo, index) => {
            const isMarked = sheet.isMarked(photo.id);
            const note = moderationNote(photo);
            return (
              <motion.li
                key={photo.id}
                layout="position"
                {...listItem(index)}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <div
                  className={cn(
                    "relative aspect-[4/5] overflow-hidden rounded-xl bg-muted sm:rounded-2xl",
                    isMarked && "ring-4 ring-primary",
                  )}
                >
                  <button
                    type="button"
                    aria-label={photoAlt(photo)}
                    onClick={() => open(photo.id)}
                    className="block size-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    {images.isBroken(photo.thumbnailUrl) ? (
                      <span className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
                        <ImageOff className="size-6" aria-hidden="true" />
                        <span className="text-xs">Sin imagen</span>
                      </span>
                    ) : (
                      <img
                        src={photo.thumbnailUrl}
                        alt=""
                        loading="lazy"
                        onError={() => images.onError(photo.thumbnailUrl)}
                        className="size-full object-cover"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-pressed={isMarked}
                    aria-label={`Marcar ${photoAlt(photo).toLowerCase()}`}
                    onClick={() => sheet.toggle(photo.id)}
                    className="absolute right-0 top-0 flex size-12 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full border-2 shadow-soft transition-colors",
                        isMarked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-primary bg-card/80",
                      )}
                    >
                      <AnimatePresence>
                        {isMarked && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                          >
                            <Check className="size-4" aria-hidden="true" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </div>
                {showStatus && <p className="mt-1.5 text-xs text-muted-foreground">{STATUS_LABEL[photo.status]}</p>}
                {note && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{note}</p>}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {photo && (
        <PhotoViewer
          photo={photo}
          broken={images.isBroken(photo.imageUrl)}
          onImageError={() => images.onError(photo.imageUrl)}
          {...viewer}
        />
      )}
      {/* Portal: a transformed ancestor would capture the fixed bar. */}
      {createPortal(
        <AnimatePresence>
          {sheet.hasMarked && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%", pointerEvents: "none" }}
              role="toolbar"
              aria-label={`Acciones para ${sheet.count}`}
              className="fixed inset-x-0 bottom-0 z-20 border-t md:left-60 border-border bg-card px-4 py-3 shadow-petal"
            >
              <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2">
                <span className="w-full text-center text-sm sm:w-auto sm:pr-4">{sheet.count}</span>
                <AdminButton
                  className="flex-1 sm:flex-none"
                  disabled={sheet.busy || !sheet.canApprove}
                  onClick={() => void sheet.approve()}
                >
                  <Check aria-hidden="true" /> Aprobar
                </AdminButton>
                <AdminButton
                  className="flex-1 sm:flex-none"
                  variant="secondary"
                  disabled={sheet.busy || !sheet.canReject}
                  onClick={() => void sheet.reject()}
                >
                  <X aria-hidden="true" /> Rechazar
                </AdminButton>
                <ConfirmButton
                  className="w-full sm:w-auto"
                  disabled={sheet.busy}
                  question={`¿Borrar ${sheet.count}?`}
                  onConfirm={() => void sheet.remove()}
                >
                  <Trash2 aria-hidden="true" /> Borrar
                </ConfirmButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};
