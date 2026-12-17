import { useState } from "react";
import type { AdminPhoto } from "@/types/admin";
import type { usePhotoSheet } from "./usePhotoSheet";

/** Which photo is enlarged. A reload that drops it closes the viewer. */
export const usePhotoGallery = (photos: AdminPhoto[], sheet: ReturnType<typeof usePhotoSheet>) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const index = photos.findIndex((photo) => photo.id === openId);
  const photo = photos[index] ?? null;

  const step = (offset: number) => {
    const next = photos[index + offset];
    if (next) setOpenId(next.id);
  };
  /** Decides on the enlarged photo and moves on, unless the person already moved. */
  const decide = async (action: (targets: string[]) => Promise<boolean>) => {
    if (!photo) return;
    const next = photos[index + 1];
    if ((await action([photo.id])) && next) {
      setOpenId((current) => (current === photo.id ? next.id : current));
    }
  };

  return {
    photo,
    position: index + 1,
    total: photos.length,
    busy: sheet.busy,
    marked: photo !== null && sheet.isMarked(photo.id),
    hasPrevious: index > 0,
    hasNext: index >= 0 && index < photos.length - 1,
    open: setOpenId,
    onClose: () => setOpenId(null),
    onPrevious: () => step(-1),
    onNext: () => step(1),
    onMark: () => photo && sheet.toggle(photo.id),
    onApprove: () => void decide(sheet.approve),
    onReject: () => void decide(sheet.reject),
    onRemove: () => void decide(sheet.remove),
    onBlock: photo?.guestUuid ? () => void sheet.block(photo.guestUuid as string) : undefined,
  };
};
