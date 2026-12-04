import { useCallback, useState } from "react";
import { adminApi } from "@/services/admin.service";
import type { PhotoStatus } from "@/types/admin";
import { useAdminData } from "./useAdminData";

export const useEventPhotos = (eventId: number) => {
  const [query, setQuery] = useState<{ status: PhotoStatus | ""; page: number }>({ status: "", page: 0 });
  const photos = useAdminData(
    useCallback(() => adminApi.eventPhotos(eventId, query.status, query.page), [eventId, query]),
  );

  // Deciding on every photo of the last page leaves it empty.
  if (query.page > 0 && photos.data?.content.length === 0) setQuery({ ...query, page: query.page - 1 });

  return {
    ...photos,
    status: query.status,
    setStatus: (status: PhotoStatus | "") => setQuery({ status, page: 0 }),
    setPage: (page: number) => setQuery({ ...query, page }),
  };
};
