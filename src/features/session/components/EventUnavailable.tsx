import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { EventUnavailableProps } from "../interfaces";

/** A wedding code that leads nowhere, with the way back to typing another one. */
export const EventUnavailable = ({ message }: EventUnavailableProps) => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-soft px-6">
      <div className="max-w-sm text-center">
        <Heart className="mx-auto mb-4 size-8 text-primary" aria-hidden="true" />
        <p className="text-muted-foreground">{message}</p>
        <Link
          to="/auth/code-entry"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground"
        >
          Escribir otro código
        </Link>
      </div>
    </main>
  );
};
