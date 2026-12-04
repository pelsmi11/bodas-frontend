import { useMemo, useState } from "react";
import type { AuthSessionActions, AuthSessionState } from "../interfaces";
import { publishAuthSessionState } from "../lib/authSessionSnapshot";
import type { SessionData } from "../lib/sessionApi";

export const useAuthSessionProvider = () => {
  const [status, setStatus] = useState<AuthSessionState["status"]>("restoring");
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

  return { value, actions };
};
