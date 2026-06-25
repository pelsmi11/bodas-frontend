import type { Event } from "@/types";

export interface QrCardProps {
  event: Event | null;
  uploadUrl: string;
}

export interface HeroSectionProps {
  eventToken: string;
}
