import { useContext } from "react";
import type { AuthSessionActions, AuthSessionState } from "../interfaces";
import { AuthActionsContext, AuthSessionContext } from "../lib/authSessionContext";

export const useAuthSessionState = (): AuthSessionState => {
  const state = useContext(AuthSessionContext);
  if (!state) throw new Error("useAuthSessionState requires AuthSessionProvider");
  return state;
};

export const useAuthSessionActions = (): AuthSessionActions => {
  const actions = useContext(AuthActionsContext);
  if (!actions) throw new Error("useAuthSessionActions requires AuthSessionProvider");
  return actions;
};
