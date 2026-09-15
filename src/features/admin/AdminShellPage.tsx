import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

import { useAuthSessionState } from "@/features/auth/lib/useAuthSession";
import { useAuthFlow } from "@/features/auth/lib/useAuthFlow";

/**
 * Minimal administrative shell (visual route guard ONLY — the backend enforces
 * ROLE_ADMIN + ownership; this guard is UX, not security — FR-016).
 * Full admin dashboard is OUT OF SCOPE for this feature.
 */
export function AdminShellPage() {
  const navigate = useNavigate();
  const { status, role } = useAuthSessionState();
  const { endSession } = useAuthFlow();

  useEffect(() => {
    if (status === "anonymous" || (status === "authenticated" && role !== "ADMIN")) {
      navigate("/", { replace: true });
    }
  }, [status, role, navigate]);

  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-soft">
        <Heart className="mb-2 size-6 fill-primary text-primary" aria-hidden="true" />
        <h1 className="font-display text-3xl text-foreground">Área administrativa</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sesión de administrador activa. La gestión completa llega en la siguiente fase.
        </p>
        <Button
          variant="outline"
          className="mt-6 h-11 w-full rounded-full"
          onClick={() => {
            endSession().then(() => navigate("/", { replace: true }));
          }}
        >
          Cerrar sesión
        </Button>
      </div>
    </main>
  );
}
