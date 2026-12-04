import { useEffect, useRef } from "react";
import { useSessionStore } from "@/features/session/lib/store/useSessionStore";
import { getAccessToken } from "../lib/authClient";
import { bootstrapSession } from "../lib/sessionApi";
import { useAuthSessionActions } from "./useAuthSession";

/**
 * T048 — session restoration on app load: the SAME idempotent bootstrap used
 * after login rebuilds role, events and reconciliation in the non-persisted
 * context. Tokens stay with Amplify (never in Zustand); guestUuid stays
 * exclusively in useSessionStore.
 *
 * It never navigates: people stay on the page they opened (AuthPage redirects
 * whoever is already signed in).
 *
 * Failure handling: renewal failure / network error clears ONLY the
 * authenticated context and preserves guestUuid.
 */
export const useSessionRestore = () => {
  const actions = useAuthSessionActions();
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    void (async () => {
      try {
        // 1) ask Amplify whether a session already exists
        const token = await getAccessToken();
        if (!token) return actions.reset(); // no existing session → anonymous (guestUuid kept)
        // 2) same idempotent bootstrap used after login
        actions.applySession(await bootstrapSession(useSessionStore.getState().guestUuid));
      } catch {
        // renewal failure / network error → anonymous view-state only
        actions.reset();
      }
    })();
  }, [actions]);
};
