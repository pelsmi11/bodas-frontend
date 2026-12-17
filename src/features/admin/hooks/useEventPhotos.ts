import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { adminApi } from "@/services/admin.service";
import type { PhotoStatus } from "@/types/admin";
import { PHOTO_FILTERS } from "../utils/constants";
import { useAdminData } from "./useAdminData";

/** The status filter is in the URL (?status=PENDING) so the wedding list can link straight to it. */
export const useEventPhotos = (eventId: number) => {
  const [params, setParams] = useSearchParams();
  const asked = params.get("status") ?? "";
  const status = PHOTO_FILTERS.some(([value]) => value === asked) ? (asked as PhotoStatus | "") : "";
  const [page, setPage] = useState(0);
  const photos = useAdminData(
    useCallback(() => adminApi.eventPhotos(eventId, status, page), [eventId, status, page]),
  );

  // Deciding on every photo of the last page leaves it empty.
  if (page > 0 && photos.data?.content.length === 0) setPage(page - 1);

  const setStatus = (next: PhotoStatus | "") => {
    setPage(0);
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next) updated.set("status", next);
        else updated.delete("status");
        return updated;
      },
      { replace: true },
    );
  };

  return { ...photos, status, setStatus, setPage };
};
