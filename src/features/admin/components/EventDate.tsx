import { Heart } from "lucide-react";
import type { EventDateProps } from "../interfaces";
import { formatDay, formatMonth } from "../utils/functions";

/** The date as a wedding invitation prints it. */
export const EventDate = ({ iso }: EventDateProps) => {
  return (
    <span className="flex size-20 shrink-0 flex-col items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
      {iso ? (
        <>
          <span className="font-display text-4xl leading-none lining-nums">{formatDay(iso)}</span>
          <span className="mt-1 text-xs">{formatMonth(iso)}</span>
        </>
      ) : (
        <>
          <Heart className="size-5 text-primary" aria-hidden="true" />
          <span className="mt-1 text-xs">Sin fecha</span>
        </>
      )}
    </span>
  );
};
