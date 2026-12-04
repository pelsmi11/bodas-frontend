import { createContext } from "react";
import type { AuthSessionActions, AuthSessionState } from "../interfaces";

export const AuthSessionContext = createContext<AuthSessionState | null>(null);
export const AuthActionsContext = createContext<AuthSessionActions | null>(null);
