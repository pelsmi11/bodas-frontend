import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

import type { EventSelectorProps } from "../interfaces";

/** Multi-event selector (no silent default) — FR-004. */
export const EventSelector = ({ events }: EventSelectorProps) => {
  const navigate = useNavigate();

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Selecciona tu evento">
      <h2 className="font-display text-2xl text-foreground">Tus eventos</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {events.map((event) => (
          <li key={event.eventToken}>
            <Button
              variant="outline"
              className="h-12 w-full justify-start rounded-full px-5 text-base"
              onClick={() => navigate(`/event/${event.eventToken}`)}
            >
              {event.name ?? event.eventToken}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};
