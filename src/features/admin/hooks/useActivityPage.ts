import { useCallback, useState } from "react";
import { adminApi } from "@/services/admin.service";
import { useAdminData } from "./useAdminData";

export const useActivityPage = () => {
  const [page, setPage] = useState(0);
  const activity = useAdminData(useCallback(() => adminApi.audit(page), [page]));

  return { ...activity, setPage };
};
