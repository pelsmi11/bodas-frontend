import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "@/services/admin.service";
import type { EventInput } from "@/types/admin";
import { SEARCH_DEBOUNCE_MS } from "../utils/constants";
import { useAdminAction } from "./useAdminAction";
import { useAdminData } from "./useAdminData";

export const useEventsPage = () => {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState({ search: "", page: 0 });
  const { busy, run } = useAdminAction();
  const events = useAdminData(useCallback(() => adminApi.events(query.search, query.page), [query]));

  useEffect(() => {
    const search = draft.trim();
    if (search === query.search) return;
    const timer = setTimeout(() => setQuery({ search, page: 0 }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, query.search]);

  const create = (input: EventInput) =>
    run(async () => {
      const event = await adminApi.createEvent(input);
      navigate(`/admin/events/${event.id}`);
    }, "Boda creada");

  return {
    ...events,
    busy,
    creating,
    openForm: () => setCreating(true),
    closeForm: () => setCreating(false),
    create,
    draft,
    setDraft,
    search: query.search,
    setPage: (page: number) => setQuery({ ...query, page }),
  };
};
