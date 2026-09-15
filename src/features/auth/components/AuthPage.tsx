import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { useAuthSessionState } from "../lib/useAuthSession";
import { LoginForm } from "./LoginForm";
import { RegisterConfirmForm } from "./RegisterConfirmForm";
import { PasswordResetForm } from "./PasswordResetForm";

/**
 * Unified auth experience at `/` (FR-001): login, guest registration, email
 * confirmation, password recovery. The app-level AuthSessionProvider is shared
 * with protected routes so login and restoration update the same view-state.
 */
export function AuthPage() {
  return <AuthTabs />;
}
function AuthTabs() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const returnTo = params.get("returnTo");
  const view = (params.get("view") as "login" | "register" | "reset") ?? "login";
  const { status, role } = useAuthSessionState();

  useEffect(() => {
    if (status === "authenticated" && role === "ADMIN") {
      // navigation is handled by useAuthFlow; nothing to do here
    }
  }, [status, role]);

  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md">
        <nav className="mb-6 flex justify-center gap-2" aria-label="Opciones de cuenta">
          {(
            [
              ["login", "Iniciar sesión"],
              ["register", "Crear cuenta"],
              ["reset", "Recuperar"],
            ] as const
          ).map(([key, labelText]) => (
            <a
              key={key}
              href={`/?view=${key}`}
              className={
                view === key
                  ? "rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
                  : "rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              }
              aria-current={view === key ? "page" : undefined}
            >
              {labelText}
            </a>
          ))}
        </nav>
        {view === "register" ? <RegisterConfirmForm /> : view === "reset" ? <PasswordResetForm /> : <LoginForm returnTo={returnTo} />}
      </div>
    </main>
  );
}
