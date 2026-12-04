import { useSessionRestore } from "../hooks";

/** Runs inside the session provider; renders nothing. */
export const SessionRestorer = () => {
  useSessionRestore();
  return null;
};
