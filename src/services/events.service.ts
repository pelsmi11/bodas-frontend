import type { Event } from "@/types";

const MOCK_EVENTS: Event[] = [
  {
    id: "evt-1",
    eventToken: "demo",
    title: "Ana & Carlos",
    subtitle: "8 de mayo, 2026 · Jardín del Lago",
  },
  {
    id: "evt-2",
    eventToken: "boda-ejemplo",
    title: "María & Pedro",
    subtitle: "15 de junio, 2026 · Hacienda Santa Rosa",
  },
  {
    id: "evt-3",
    eventToken: "ana-y-carlos",
    title: "Ana & Carlos",
    subtitle: "8 de mayo, 2026 · Jardín del Lago",
  },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getEventByeventToken(eventToken: string): Promise<Event | null> {
  await delay(500);
  return MOCK_EVENTS.find((e) => e.eventToken === eventToken) ?? null;
}

export async function getEventById(id: string): Promise<Event | null> {
  await delay(300);
  return MOCK_EVENTS.find((e) => e.id === id) ?? null;
}
