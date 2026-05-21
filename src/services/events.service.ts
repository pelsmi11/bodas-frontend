import type { Event } from "@/types";

const MOCK_EVENTS: Event[] = [
  {
    id: "evt-1",
    slug: "demo",
    title: "Ana & Carlos",
    subtitle: "8 de mayo, 2026 · Jardín del Lago",
  },
  {
    id: "evt-2",
    slug: "boda-ejemplo",
    title: "María & Pedro",
    subtitle: "15 de junio, 2026 · Hacienda Santa Rosa",
  },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getEventBySlug(slug: string): Promise<Event | null> {
  await delay(500);
  return MOCK_EVENTS.find((e) => e.slug === slug) ?? null;
}

export async function getEventById(id: string): Promise<Event | null> {
  await delay(300);
  return MOCK_EVENTS.find((e) => e.id === id) ?? null;
}
