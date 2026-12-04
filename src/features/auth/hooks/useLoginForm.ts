import { useState, type FormEvent } from "react";
import { mapAuthError } from "../lib/errorMapping";
import { useAuthFlow } from "./useAuthFlow";

export const useLoginForm = (returnTo?: string | null) => {
  const { completeSignIn } = useAuthFlow();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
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
  };

  return { email, setEmail, password, setPassword, error, pending, handleSubmit };
};
