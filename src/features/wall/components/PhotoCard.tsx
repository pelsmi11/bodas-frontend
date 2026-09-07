import type { PhotoCardProps } from "../interfaces";

export const PhotoCard = ({ photo, duplicateIndex }: PhotoCardProps) => {
  return (
    <figure
      key={`${photo.id}-${duplicateIndex}`}
      className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-soft group"
    >
      <img
        src={photo.imageUrl}
        alt="Foto compartida por un invitado"
        loading="lazy"
        className="w-full h-auto object-cover block"
      />
    </figure>
  );
}
