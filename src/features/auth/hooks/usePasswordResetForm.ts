import { useState, type FormEvent } from "react";
import { confirmPasswordReset, requestPasswordReset } from "../lib/authClient";
import { mapAuthError } from "../lib/errorMapping";

export const usePasswordResetForm = (onDone?: () => void) => {
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleRequest = async (event: FormEvent) => {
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
  };

  const handleConfirm = async (event: FormEvent) => {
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
  };

  return {
    step,
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    error,
    notice,
    pending,
    handleRequest,
    handleConfirm,
  };
};
