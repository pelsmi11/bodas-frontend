import { PhotoCard } from "./PhotoCard";
import type { MarqueeColumnProps } from "../interfaces";

export const MarqueeColumn = ({ photos, direction, speed }: MarqueeColumnProps) => {
  const duplicated = [...photos, ...photos];

  return (
    <div
      className="flex flex-col gap-2 sm:gap-3 will-change-transform"
      style={{
        animation: `marquee-${direction} ${speed}s linear infinite`,
      }}
    >
      {duplicated.map((p, i) => (
        <PhotoCard key={`${p.id}-${i}`} photo={p} duplicateIndex={i} />
      ))}
    </div>
  );
}
