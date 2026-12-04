import { Navigate } from "react-router-dom";
import { LoginForm, PasswordResetForm, RegisterConfirmForm, SessionLoading } from "./components";
import { useAuthPage } from "./hooks";
import { AUTH_VIEWS } from "./utils/constants";

/**
 * Unified auth experience at `/` (FR-001): login, guest registration, email
 * confirmation, password recovery. The app-level AuthSessionProvider is shared
 * with protected routes so login and restoration update the same view-state.
 */
const AuthPage = () => {
  const { view, returnTo, restoring, target } = useAuthPage();

  if (restoring) return <SessionLoading />;
  if (target) {
    return (
      <>
        <Navigate to={target} replace />
        <SessionLoading />
      </>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md">
        <nav className="mb-6 flex justify-center gap-2" aria-label="Opciones de cuenta">
          {AUTH_VIEWS.map(([key, labelText]) => (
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
};

export default AuthPage;
