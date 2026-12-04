import { useState, type FormEvent } from "react";
import { confirmEmail, resendCode, signUpGuest } from "../lib/authClient";
import { mapAuthError } from "../lib/errorMapping";

export const useRegisterConfirmForm = () => {
  const [step, setStep] = useState<"register" | "confirm">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendPending, setResendPending] = useState(false);
  const [retryIn, setRetryIn] = useState(0);

  const handleRegister = async (event: FormEvent) => {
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
  };

  const handleConfirm = async (event: FormEvent) => {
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
  };

  const handleResend = () => {
    if (resendPending || retryIn > 0) return;
    setResendPending(true);
    setError(null);
    resendCode(email)
      .then(() => startRetryCountdown(30))
      .catch((cause) => setError(mapAuthError(cause)))
      .finally(() => setResendPending(false));
  };

  const startRetryCountdown = (seconds: number) => {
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
  };

  return {
    step,
    email,
    setEmail,
    password,
    setPassword,
    code,
    setCode,
    error,
    notice,
    pending,
    resendPending,
    retryIn,
    handleRegister,
    handleConfirm,
    handleResend,
  };
};
