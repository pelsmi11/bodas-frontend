import { Heart } from "lucide-react";

export const SessionLoading = () => {
  return (
    <main role="status" className="flex min-h-dvh items-center justify-center">
      <Heart className="size-8 fill-primary text-primary motion-safe:animate-pulse" aria-hidden="true" />
      <span className="sr-only">Comprobando tu sesión…</span>
    </main>
  );
};
