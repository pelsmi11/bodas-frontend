import { cn } from "@/lib/utils";
import { MarqueeColumn } from "./MarqueeColumn";
import type { MarqueeGridProps } from "../interfaces";

export const MarqueeGrid = ({ columns }: MarqueeGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 p-2 sm:p-3 h-screen">
      {columns.map((col, ci) => (
        <div
          key={ci}
          className={cn(
            "relative overflow-hidden rounded-2xl sm:rounded-3xl",
            ci >= 1 && "hidden sm:block",
            ci >= 2 && "sm:hidden md:block",
            ci === 3 && "md:hidden lg:block",
          )}
        >
          <MarqueeColumn
            photos={col}
            direction={ci % 2 === 0 ? "up" : "down"}
            speed={60 + ci * 8}
          />
        </div>
      ))}
    </div>
  );
}
