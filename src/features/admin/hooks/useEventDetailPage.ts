import { useCallback } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { adminApi } from "@/services/admin.service";
import { useAdminData } from "./useAdminData";

export const useEventDetailPage = () => {
  const eventId = Number(useParams().id);
  const [params, setParams] = useSearchParams();
  const { data: event, ...state } = useAdminData(useCallback(() => adminApi.event(eventId), [eventId]));

  return {
    ...state,
    event,
    eventId,
    tab: params.get("tab") ?? "photos",
    selectTab: (tab: string) => setParams({ tab }, { replace: true }),
  };
};
