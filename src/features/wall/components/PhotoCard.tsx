import type { PhotoCardProps } from "../interfaces";

export const PhotoCard = ({ photo, duplicateIndex }: PhotoCardProps) => {
  return (
    <figure
      key={`${photo.id}-${duplicateIndex}`}
      className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-soft group"
    >
      <img
        src={photo.public_url}
        alt={photo.uploader_name ?? "Foto"}
        loading="lazy"
        className="w-full h-auto object-cover block"
      />
      {photo.uploader_name && (
        <figcaption className="absolute inset-x-0 bottom-0 p-1.5 sm:p-2 bg-linear-to-t from-black/70 to-transparent text-white text-[10px] sm:text-xs font-display italic">
          {photo.uploader_name}
        </figcaption>
      )}
    </figure>
  );
}
