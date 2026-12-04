import type { ReactNode } from "react";
import type { SessionData, SessionEvent } from "../lib/sessionApi";

export interface AuthSessionState {
  /** "restoring" until the first load knows whether a session exists. */
  status: "restoring" | "anonymous" | "authenticating" | "authenticated";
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

export type AuthView = "login" | "register" | "reset";

export interface AuthSessionProviderProps {
  children: ReactNode;
}

export interface LoginFormProps {
  returnTo?: string | null;
}

export interface PasswordResetFormProps {
  onDone?: () => void;
}

export interface EventSelectorProps {
  events: SessionEvent[];
}
