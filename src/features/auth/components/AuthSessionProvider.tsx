import { useAuthSessionProvider } from "../hooks";
import type { AuthSessionProviderProps } from "../interfaces";
import { AuthActionsContext, AuthSessionContext } from "../lib/authSessionContext";

export const AuthSessionProvider = ({ children }: AuthSessionProviderProps) => {
  const { value, actions } = useAuthSessionProvider();

  return (
    <AuthSessionContext.Provider value={value}>
      <AuthActionsContext.Provider value={actions}>{children}</AuthActionsContext.Provider>
    </AuthSessionContext.Provider>
  );
};
