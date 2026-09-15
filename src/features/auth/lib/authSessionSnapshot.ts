import type { AuthSessionState } from "./useAuthSession";

/**
 * Module-level snapshot of the authenticated session view-state, readable from
 * non-hook contexts (e.g., the logout orchestrator). Only view-state — no tokens.
 */
let latest: AuthSessionState | null = null;

export function publishAuthSessionState(state: AuthSessionState): void {
  latest = state;
}

export function authSessionSnapshot(): AuthSessionState {
  if (!latest) throw new Error("AuthSessionProvider not mounted");
  return latest;
}
