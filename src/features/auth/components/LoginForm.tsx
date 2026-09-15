import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useAuthFlow } from "../lib/useAuthFlow";
import { mapAuthError } from "../lib/errorMapping";

/**
 * Login screen at `/`. On success runs the idempotent bootstrap and redirects
 * by role/participation. Errors are neutral (may reveal duplicate accounts per
 * provider behavior — documented limitation, research.md §A).
 */
export function LoginForm({ returnTo }: { returnTo?: string | null }) {
  const { completeSignIn } = useAuthFlow();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await completeSignIn(email, password, returnTo);
    } catch (cause) {
      setError(mapAuthError(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md">
        <header className="mb-10 flex flex-col items-center gap-2 text-center">
          <Heart className="size-6 fill-primary text-primary" aria-hidden="true" />
          <span className="font-display text-3xl italic text-primary">Petals</span>
          <p className="text-sm text-muted-foreground">
            Inicia sesión para volver a tus bodas guardadas
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border bg-card p-6 shadow-soft"
          aria-label="Formulario de inicio de sesión"
        >
          <label htmlFor="email" className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
            Correo
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 h-11 rounded-2xl"
          />
          <label htmlFor="password" className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
            Contraseña
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 h-11 rounded-2xl"
          />

          {error && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-full py-3 text-base"
          >
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : "Iniciar sesión"}
          </Button>
        </form>
      </div>
    </main>
  );
}
