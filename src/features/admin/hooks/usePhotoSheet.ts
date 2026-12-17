import { useState } from "react";
import { adminApi } from "@/services/admin.service";
import type { AdminPhoto } from "@/types/admin";
import { photoCountLabel } from "../utils/functions";
import { useAdminAction } from "./useAdminAction";

export const usePhotoSheet = (eventId: number, photos: AdminPhoto[], onChanged: () => void) => {
  const [marked, setMarked] = useState<string[]>([]);
  const { busy, run } = useAdminAction();
  // A reload can drop photos that were marked.
  const ids = photos.filter((photo) => marked.includes(photo.id)).map((photo) => photo.id);
  const count = photoCountLabel(ids.length);
  const allMarked = ids.length === photos.length;
  const markedPhotos = photos.filter((photo) => ids.includes(photo.id));

  const isMarked = (id: string) => ids.includes(id);
  const toggle = (id: string) => setMarked(isMarked(id) ? ids.filter((other) => other !== id) : [...ids, id]);
  const toggleAll = () => setMarked(allMarked ? [] : photos.map((photo) => photo.id));

  const decide = async (
    targets: string[],
    verb: string,
    action: (targets: string[]) => Promise<unknown>,
  ): Promise<boolean> => {
    const ok = await run(() => action(targets), `${verb}: ${photoCountLabel(targets.length)}`, {
      404: "Alguna foto ya no existe.",
      409: "Otra persona del equipo ya borró alguna de estas fotos.",
    });
    setMarked((current) => current.filter((id) => !targets.includes(id)));
    onChanged();
    return ok;
  };
  /** Without targets they act on the marked photos. */
  const approve = (targets = ids) =>
    decide(targets, "Aprobada", (photoIds) => adminApi.moderate(photoIds, "APPROVE"));
  const reject = (targets = ids) =>
    decide(targets, "Rechazada", (photoIds) => adminApi.moderate(photoIds, "REJECT"));
  const remove = (targets = ids) => decide(targets, "Borrada", adminApi.deletePhotos);
  const block = (guestUuid: string) =>
    run(
      () => adminApi.setBlocked(eventId, guestUuid, true),
      "Bloqueado: ese dispositivo ya no puede subir fotos a esta boda",
    );

  return {
    busy,
    count,
    hasMarked: ids.length > 0,
    allMarked,
    // Nothing to do when every marked photo already has that status.
    canApprove: markedPhotos.some((photo) => photo.status !== "APPROVED"),
    canReject: markedPhotos.some((photo) => photo.status !== "REJECTED"),
    isMarked,
    toggle,
    toggleAll,
    approve,
    reject,
    remove,
    block,
  };
};
