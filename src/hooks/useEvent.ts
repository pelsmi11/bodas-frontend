import { useEffect, useState } from "react";
import type { Event } from "@/types";
import { getEventByEventToken } from "@/services/events.service";

interface EventState {
  token: string;
  event: Event | null;
  error: string;
}

export const useEvent = (eventToken: string) => {
  const [state, setState] = useState<EventState>({ token: "", event: null, error: "" });

  useEffect(() => {
    if (!eventToken) return;

    let cancelled = false;
    getEventByEventToken(eventToken)
      .then((event) => {
        if (!cancelled) setState({ token: eventToken, event, error: "" });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            token: eventToken,
            event: null,
            error: error instanceof Error ? error.message : "Error al cargar evento",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eventToken]);

  if (!eventToken) return { event: null, loading: false, error: "" };
  const isCurrentToken = state.token === eventToken;
  return {
    event: isCurrentToken ? state.event : null,
    loading: !isCurrentToken,
    error: isCurrentToken ? state.error : "",
  };
};
