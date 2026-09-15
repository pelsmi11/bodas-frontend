/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { SessionData } from "./sessionApi";
import { publishAuthSessionState } from "./authSessionSnapshot";

/**
 * Non-persisted authenticated session context (view-state only).
 * NO Access/ID/Refresh tokens are ever stored here — Amplify's token provider
 * owns storage, renewal and removal. On reload the app re-derives state.
 * The anonymous identity (guestUuid) lives exclusively in useSessionStore.
 */

export interface AuthSessionState {
  status: "anonymous" | "authenticating" | "authenticated";
  role: "ADMIN" | "GUEST" | null;
  events: SessionData["events"];
  /** FR-010: rotate guestUuid after logout when true (account A/B case). */
  rotateGuestUuid: boolean;
}

export interface AuthSessionActions {
  startAuthenticating: () => void;
  applySession: (session: SessionData) => void;
  reset: () => void;
}

const AuthSessionContext = createContext<AuthSessionState | null>(null);
/** Module-level snapshot for non-hook contexts (logout orchestrator). */const AuthActionsContext = createContext<AuthSessionActions | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthSessionState["status"]>("anonymous");
  const [role, setRole] = useState<AuthSessionState["role"]>(null);
  const [events, setEvents] = useState<SessionData["events"]>([]);
  const [rotateGuestUuid, setRotateGuestUuid] = useState(false);

  const value = useMemo<AuthSessionState>(
    () => ({ status, role, events, rotateGuestUuid }),
    [status, role, events, rotateGuestUuid],
  );
  publishAuthSessionState(value);
  const actions = useMemo<AuthSessionActions>(
    () => ({
      startAuthenticating: () => setStatus("authenticating"),
      applySession: (session) => {
        setStatus("authenticated");
        setRole(session.role);
        setEvents(session.events);
        if (session.reconciliation.rotateGuestUuid) setRotateGuestUuid(true);
      },
      reset: () => {
        setStatus("anonymous");
        setRole(null);
        setEvents([]);
        // rotateGuestUuid intentionally kept: logout path reads it before clearing
      },
    }),
    [],
  );

  return (
    <AuthSessionContext.Provider value={value}>
      <AuthActionsContext.Provider value={actions}>{children}</AuthActionsContext.Provider>
    </AuthSessionContext.Provider>
  );
}

export function useAuthSessionState(): AuthSessionState {
  const state = useContext(AuthSessionContext);
  if (!state) throw new Error("useAuthSessionState requires AuthSessionProvider");
  return state;
}

export function useAuthSessionActions(): AuthSessionActions {
  const actions = useContext(AuthActionsContext);
  if (!actions) throw new Error("useAuthSessionActions requires AuthSessionProvider");
  return actions;
}
