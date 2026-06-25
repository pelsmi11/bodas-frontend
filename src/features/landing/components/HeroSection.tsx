import { Link } from "react-router-dom";
import { Monitor, Sparkles } from "lucide-react";
import type { HeroSectionProps } from "../interfaces";

export const HeroSection = ({ eventToken }: HeroSectionProps) => {
  return (
    <div className="animate-float-in">
      <p className="font-body uppercase tracking-[0.3em] text-xs text-muted-foreground mb-6">
        Recuerdos en tiempo real
      </p>
      <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-foreground text-balance">
        Cada momento de tu boda, <em className="text-primary">en una sola pantalla</em>.
      </h1>
      <p className="mt-6 text-lg text-muted-foreground max-w-md leading-relaxed">
        Tus invitados escanean el código QR, suben las fotos que toman y aparecen al
        instante en la pantalla del salón. Sin apps, sin registros.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to={`/event/${eventToken}/wall`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-body font-medium shadow-soft hover:opacity-90 transition"
        >
          <Monitor className="size-4" /> Abrir muro en vivo
        </Link>
        <Link
          to={`/event/${eventToken}/upload`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-secondary text-secondary-foreground font-body font-medium hover:bg-accent transition"
        >
          <Sparkles className="size-4" /> Probar como invitado
        </Link>
      </div>
    </div>
  );
}
