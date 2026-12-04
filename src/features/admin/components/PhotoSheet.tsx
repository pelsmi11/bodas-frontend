import { createPortal } from "react-dom";
import { Check, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { usePhotoGallery, usePhotoSheet } from "../hooks";
import type { PhotoSheetProps } from "../interfaces";
import { STATUS_LABEL } from "../utils/constants";
import { listItem, photoAlt } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";
import { PhotoViewer } from "./PhotoViewer";

/** Contact sheet: tap a photo to enlarge it, mark with its circle, then decide for all of them at once. */
export const PhotoSheet = ({ photos, onChanged }: PhotoSheetProps) => {
  const sheet = usePhotoSheet(photos, onChanged);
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
                    onClick={() => open(photo.id)}
                    className="block size-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <img
                      src={photo.thumbnailUrl}
                      alt={photoAlt(photo)}
                      loading="lazy"
                      className="size-full object-cover"
                    />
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
                <p className="mt-1.5 text-xs text-muted-foreground">{STATUS_LABEL[photo.status]}</p>
                {photo.moderationDetails?.reason && (
                  <p className="text-xs text-muted-foreground">{photo.moderationDetails.reason}</p>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {photo && <PhotoViewer photo={photo} {...viewer} />}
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
                  disabled={sheet.busy}
                  onClick={() => void sheet.approve()}
                >
                  <Check aria-hidden="true" /> Aprobar
                </AdminButton>
                <AdminButton
                  className="flex-1 sm:flex-none"
                  variant="secondary"
                  disabled={sheet.busy}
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
