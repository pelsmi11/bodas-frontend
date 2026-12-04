import { useCallback } from "react";
import { adminApi } from "@/services/admin.service";
import { useAdminAction } from "./useAdminAction";
import { useAdminData } from "./useAdminData";

export const useEventSummary = (eventId: number) => {
  const { busy, run } = useAdminAction();
  const summary = useAdminData(
    useCallback(async () => {
      const [stats, uploads] = await Promise.all([adminApi.stats(eventId), adminApi.uploadsPerHour(eventId)]);
      return { stats, uploads };
    }, [eventId]),
  );

  const download = () =>
    run(async () => window.location.assign(await adminApi.exportUrl(eventId)), "Descarga iniciada");

  return { ...summary, busy, download };
};
