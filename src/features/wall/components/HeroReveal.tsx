import { Sparkles } from "lucide-react";
import type { HeroRevealProps } from "../interfaces";

export const HeroReveal = ({ hero }: HeroRevealProps) => {
  if (!hero) return null;

  return (
    <div
      key={hero.id}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-8 bg-background/70 backdrop-blur-xl animate-hero-in pointer-events-none"
    >
      <div className="relative w-full max-w-sm sm:max-w-xl md:max-w-2xl lg:max-w-3xl">
        <div className="absolute -top-5 sm:-top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary text-primary-foreground shadow-petal whitespace-nowrap">
          <Sparkles className="size-3.5 sm:size-4" />
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em]">Nueva foto</span>
        </div>
        <figure className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-petal border border-border bg-card animate-zoom-in">
          <img
            src={hero.public_url}
            alt=""
            className="w-full max-h-[55vh] sm:max-h-[65vh] lg:max-h-[70vh] object-cover"
          />
          <figcaption className="p-3 sm:p-6 text-center">
            {hero.uploader_name && (
              <p className="font-display text-2xl sm:text-4xl italic text-primary">
                {hero.uploader_name}
              </p>
            )}
            {hero.message && (
              <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base">
                "{hero.message}"
              </p>
            )}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
