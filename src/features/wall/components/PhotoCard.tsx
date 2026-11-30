import { memo } from "react";
import type { PhotoCardProps } from "../interfaces";

export const PhotoCard = memo(({ photo, decorative = false }: PhotoCardProps) => {
  const hasSize = photo.width !== undefined && photo.height !== undefined;
  return (
    <figure className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-soft [contain:content]">
      <img
        src={photo.imageUrl}
        alt={decorative ? "" : "Foto compartida por un invitado"}
        loading="lazy"
        decoding="async"
        draggable={false}
        width={photo.width}
        height={photo.height}
        style={hasSize ? { aspectRatio: `${photo.width} / ${photo.height}` } : undefined}
        className="w-full h-auto object-cover block bg-muted"
      />
    </figure>
  );
});
PhotoCard.displayName = "PhotoCard";
