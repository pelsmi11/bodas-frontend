import { useCallback, useState } from "react";
import { adminApi } from "@/services/admin.service";
import { useAdminData } from "./useAdminData";

export const usePendingPage = () => {
  const [page, setPage] = useState(0);
  const pending = useAdminData(useCallback(() => adminApi.pendingPhotos(page), [page]));

  // Deciding on every photo of the last page leaves it empty.
  if (page > 0 && pending.data?.content.length === 0) setPage(page - 1);

  return { ...pending, setPage };
};
