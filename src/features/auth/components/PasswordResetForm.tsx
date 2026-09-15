import { useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { confirmPasswordReset, requestPasswordReset } from "../lib/authClient";
import { mapAuthError } from "../lib/errorMapping";

/**
 * Password recovery: request code + set new password, via Amplify v6
 * resetPassword / confirmResetPassword. Responses never deliberately reveal
 * whether an email is registered.
 */
export function PasswordResetForm({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleRequest(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await requestPasswordReset(email);
      setNotice("Si el correo existe, enviamos un código de recuperación.");
      setStep("confirm");
    } catch (cause) {
      setError(mapAuthError(cause));
    } finally {
      setPending(false);
    }
  }

  async function handleConfirm(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await confirmPasswordReset(email, code, newPassword);
      setNotice("Contraseña actualizada. Ya puedes iniciar sesión.");
      onDone?.();
    } catch (cause) {
      setError(mapAuthError(cause));
    } finally {
      setPending(false);
    }
  }

  if (step === "confirm") {
    return (
      <form onSubmit={handleConfirm} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Nueva contraseña y código">
        <h2 className="font-display text-2xl text-foreground">Nueva contraseña</h2>
        <label htmlFor="reset-code" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
          Código de recuperación
        </label>
        <Input id="reset-code" inputMode="numeric" required value={code} onChange={(e) => setCode(e.target.value)} className="mb-4 h-11 rounded-2xl" />
        <label htmlFor="new-password" className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
          Nueva contraseña
        </label>
        <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mb-4 h-11 rounded-2xl" />
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="mb-3 text-sm text-primary">{notice}</p>}
        <Button type="submit" disabled={pending} className="h-12 w-full rounded-full py-3">
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : "Guardar"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequest} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Recuperación de contraseña">
      <h2 className="font-display text-2xl text-foreground">Recuperar contraseña</h2>
      <label htmlFor="reset-email" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
        Correo
      </label>
      <Input id="reset-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mb-4 h-11 rounded-2xl" />
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending} className="h-12 w-full rounded-full py-3">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : "Enviar código"}
      </Button>
    </form>
  );
}
