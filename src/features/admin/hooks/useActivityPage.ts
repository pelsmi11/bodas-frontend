import { useCallback, useState } from "react";
import { adminApi } from "@/services/admin.service";
import type { AuditEntry } from "@/types/admin";
import { useAdminData } from "./useAdminData";

interface ActivityQuery {
  page: number;
  eventId: number | null;
  admin: { sub: string; label: string } | null;
}

export const useActivityPage = () => {
  const [query, setQuery] = useState<ActivityQuery>({ page: 0, eventId: null, admin: null });
  const activity = useAdminData(
    useCallback(() => adminApi.audit(query.page, query.eventId, query.admin?.sub ?? null), [query]),
  );
  const events = useAdminData(adminApi.eventOptions);

  return {
    ...activity,
    events: events.data?.content ?? [],
    eventId: query.eventId,
    admin: query.admin,
    filtered: query.eventId !== null || query.admin !== null,
    setPage: (page: number) => setQuery({ ...query, page }),
    setEventId: (value: string) => setQuery({ ...query, page: 0, eventId: value ? Number(value) : null }),
    showOnly: (entry: AuditEntry) =>
      setQuery({ ...query, page: 0, admin: { sub: entry.adminSub, label: entry.adminEmail ?? entry.adminSub } }),
    clearAdmin: () => setQuery({ ...query, page: 0, admin: null }),
  };
};
