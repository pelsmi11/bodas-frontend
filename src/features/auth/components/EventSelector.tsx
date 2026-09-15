import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { SessionEvent } from "../lib/sessionApi";

/** Multi-event selector (no silent default) — FR-004. */
export function EventSelector({ events }: { events: SessionEvent[] }) {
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
}
/** Code/QR entry for users without events (FR-004 last branch). */
export function CodeEntry() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const token = value.trim();
    if (!token) return;
    navigate(`/event/${encodeURIComponent(token)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Ingresar código de evento">
      <h2 className="font-display text-2xl text-foreground">Entrar a un evento</h2>
      <p className="mt-1 text-sm text-muted-foreground">Escribe el código o vuelve a escanear el QR</p>
      <label htmlFor="event-code" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
        Código
      </label>
      <Input id="event-code" required value={value} onChange={(e) => setValue(e.target.value)} className="mb-2 h-11 rounded-2xl" />
      <Button type="submit" className="h-12 w-full rounded-full py-3">
        Entrar
      </Button>
    </form>
  );
}
