import { Heart } from "lucide-react";

export const EmptyWall = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-8">
      <Heart className="size-12 sm:size-16 text-primary mb-4 animate-shimmer" />
      <h2 className="font-display text-3xl sm:text-4xl text-primary">
        Esperando los primeros recuerdos…
      </h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm sm:text-base">
        Pide a los invitados que escaneen el QR para empezar a llenar este muro.
      </p>
    </div>
  );
}
