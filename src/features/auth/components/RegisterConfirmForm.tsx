import { useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { signUpGuest, confirmEmail, resendCode } from "../lib/authClient";
import { mapAuthError } from "../lib/errorMapping";

/**
 * Guest registration (always creates a GUEST — FR-002), email confirmation by
 * code, and resend with FR-018a safeguards: no simultaneous submissions and a
 * visible retry countdown (throttling respected, no new anti-abuse services).
 */
export function RegisterConfirmForm() {
  const [step, setStep] = useState<"register" | "confirm">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendPending, setResendPending] = useState(false);
  const [retryIn, setRetryIn] = useState(0);

  async function handleRegister(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await signUpGuest(email, password);
      setStep("confirm");
      startRetryCountdown(30);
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
      await confirmEmail(email, code);
      setNotice("Correo confirmado. Ya puedes iniciar sesión.");
    } catch (cause) {
      setError(mapAuthError(cause));
    } finally {
      setPending(false);
    }
  }

  function handleResend() {
    if (resendPending || retryIn > 0) return;
    setResendPending(true);
    setError(null);
    resendCode(email)
      .then(() => startRetryCountdown(30))
      .catch((cause) => setError(mapAuthError(cause)))
      .finally(() => setResendPending(false));
  }

  function startRetryCountdown(seconds: number) {
    setRetryIn(seconds);
    const timer = window.setInterval(() => {
      setRetryIn((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
  }

  if (step === "confirm") {
    return (
      <form onSubmit={handleConfirm} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Confirmación de correo">
        <h2 className="font-display text-2xl text-foreground">Confirma tu correo</h2>
        <p className="mt-1 text-sm text-muted-foreground">Enviamos un código a {email}</p>
        <label htmlFor="code" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
          Código
        </label>
        <Input id="code" inputMode="numeric" required value={code} onChange={(e) => setCode(e.target.value)} className="mb-4 h-11 rounded-2xl tracking-widest" />
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="mb-3 text-sm text-primary">{notice}</p>}
        <Button type="submit" disabled={pending} className="h-12 w-full rounded-full py-3">
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : "Confirmar"}
        </Button>
        <Button type="button" variant="ghost" onClick={handleResend} disabled={resendPending || retryIn > 0} className="mt-2 w-full rounded-full">
          {resendPending
            ? "Enviando…"
            : retryIn > 0
              ? `Reenviar código en ${retryIn}s`
              : "Reenviar código"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRegister} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Registro de invitado">
      <h2 className="font-display text-2xl text-foreground">Crear cuenta de invitado</h2>
      <p className="mt-1 text-sm text-muted-foreground">Conserva tu acceso entre dispositivos. Solo invitados.</p>
      <label htmlFor="register-email" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
        Correo
      </label>
      <Input id="register-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mb-4 h-11 rounded-2xl" />
      <label htmlFor="register-password" className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
        Contraseña
      </label>
      <Input id="register-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mb-4 h-11 rounded-2xl" />
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending} className="h-12 w-full rounded-full py-3">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : "Crear cuenta"}
      </Button>
    </form>
  );
}
