import { useEffect, useRef } from "react";

import { getAccessToken } from "./authClient";
import { bootstrapSession } from "./sessionApi";
import { useAuthSessionActions, useAuthSessionState } from "./useAuthSession";
import { useSessionStore } from "@/features/session/lib/store/useSessionStore";

/**
 * T048 — session restoration on app load: the SAME idempotent bootstrap used
 * after login rebuilds role, events and reconciliation in the non-persisted
 * context. Tokens stay with Amplify (never in Zustand); guestUuid stays
 * exclusively in useSessionStore.
 *
 * Failure handling: renewal failure / network error clears ONLY the
 * authenticated context and preserves guestUuid.
 */
export function SessionRestorer({ navigateTo }: { navigateTo?: (target: string) => void }) {
  const { status } = useAuthSessionState();
  const actions = useAuthSessionActions();
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current || status !== "anonymous") return;
    attempted.current = true;
    void (async () => {
      try {
        // 1) ask Amplify whether a session already exists
        const token = await getAccessToken();
        if (!token) return; // no existing session → stay anonymous (guestUuid kept)
        // 2) same idempotent bootstrap used after login
        const session = await bootstrapSession(useSessionStore.getState().guestUuid);
        actions.applySession(session);
        // 3) redirect per FR-004 when a destination is derivable
        if (session.role === "ADMIN") navigateTo?.("/admin");
        else if (session.events.length === 1) navigateTo?.(`/event/${session.events[0].eventToken}`);
      } catch {
        // renewal failure / network error → anonymous view-state only
        actions.reset();
      }
    })();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps -- one-shot restoration

  return null;
}
