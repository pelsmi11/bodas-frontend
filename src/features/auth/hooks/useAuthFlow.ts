import { useNavigate } from "react-router-dom";

import { useAuthSessionActions } from "./useAuthSession";
import { bootstrapSession } from "../lib/sessionApi";
import { rotateGuestUuid } from "../lib/guestRotation";
import { signInWithPassword } from "../lib/authClient";
import { useSessionStore } from "@/features/session/lib/store/useSessionStore";
import { authSessionSnapshot } from "../lib/authSessionSnapshot";
import { readOriginEventToken, redirectTarget } from "../utils/functions";

/**
 * Orchestrates the full auth flow at `/`: signIn → idempotent bootstrap →
 * redirect by role/participation (contracts/auth-session-api.md).
 * Logout: keep guestUuid; rotate it ONLY when rotateGuestUuid=true (FR-010).
 */
export const useAuthFlow = () => {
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
    const { logout } = await import("../lib/authClient");
    await logout();
    actions.reset();
    if (shouldRotate) rotateGuestUuid();
  }

  return { completeSignIn, endSession, restoreSession };
};
