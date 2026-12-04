import { useRef } from "react";
import { MarqueeColumn } from "./MarqueeColumn";
import { useWallMotion } from "../hooks";
import type { MarqueeGridProps } from "../interfaces";
import { BASE_SPEED, SPEED_STEP } from "../utils/constants";

export const MarqueeGrid = ({ columns }: MarqueeGridProps) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { registerTrack } = useWallMotion(surfaceRef);

  return (
    <div
      ref={surfaceRef}
      className="grid gap-2 sm:gap-3 p-2 sm:p-3 h-dvh touch-none select-none"
      style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
    >
      {columns.map((col, ci) => (
        <MarqueeColumn
          key={ci}
          photos={col}
          direction={ci % 2 === 0 ? "up" : "down"}
          speed={BASE_SPEED + ci * SPEED_STEP}
          registerTrack={registerTrack}
        />
      ))}
    </div>
  );
}
