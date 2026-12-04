import { useCallback, useState } from "react";
import { adminApi } from "@/services/admin.service";
import { useAdminAction } from "./useAdminAction";
import { useAdminData } from "./useAdminData";

export const useEventGuests = (eventId: number) => {
  const [page, setPage] = useState(0);
  const { busy, run } = useAdminAction();
  const devices = useAdminData(useCallback(() => adminApi.devices(eventId, page), [eventId, page]));

  const setBlocked = async (guestUuid: string, blocked: boolean) => {
    const ok = await run(
      () => adminApi.setBlocked(eventId, guestUuid, blocked),
      blocked ? "Bloqueado" : "Desbloqueado",
    );
    if (ok) devices.reload();
  };

  return { ...devices, busy, setPage, setBlocked };
};
