import { useNavigate } from "react-router-dom";

import { useAuthSessionActions } from "./useAuthSession";
import { bootstrapSession } from "./sessionApi";
import { rotateGuestUuid } from "./guestRotation";
import { signInWithPassword } from "./authClient";
import { useSessionStore } from "@/features/session/lib/store/useSessionStore";
import { authSessionSnapshot } from "./authSessionSnapshot";

/**
 * Orchestrates the full auth flow at `/`: signIn → idempotent bootstrap →
 * redirect by role/participation (contracts/auth-session-api.md).
 * Logout: keep guestUuid; rotate it ONLY when rotateGuestUuid=true (FR-010).
 */
export function useAuthFlow() {
  const actions = useAuthSessionActions();
  const navigate = useNavigate();

  async function completeSignIn(email: string, password: string, returnTo?: string | null): Promise<void> {
    actions.startAuthenticating();
    await signInWithPassword(email, password);
    const session = await bootstrapSession(useSessionStore.getState().guestUuid, readOriginEventToken() ?? undefined);
    actions.applySession(session);
    navigate(redirectTarget(session, returnTo, readOriginEventToken()), { replace: true });
  }

  async function restoreSession(eventToken?: string): Promise<void> {
    const session = await bootstrapSession(useSessionStore.getState().guestUuid, eventToken);
    actions.applySession(session);
    return;
  }

  async function endSession(): Promise<void> {
    const shouldRotate = authSessionSnapshot().rotateGuestUuid;
    const { logout } = await import("./authClient");
    await logout();
    actions.reset();
    if (shouldRotate) rotateGuestUuid();
  }

  return { completeSignIn, endSession, restoreSession };
}

export function redirectTarget(
  session: { role: string; events: { eventToken: string }[] },
  returnTo?: string | null,
  originEventToken?: string | null,
): string {
  if (session.role === "ADMIN") return returnTo?.startsWith("/admin") ? returnTo : "/admin";
  if (originEventToken) return `/event/${originEventToken}`;
  if (returnTo) return returnTo;
  if (session.events.length === 1) return `/event/${session.events[0].eventToken}`;
  if (session.events.length > 1) return "/auth/select";
  return "/auth/code-entry";
}

function readOriginEventToken(): string | null {
  return new URLSearchParams(window.location.search).get("eventToken");
}
