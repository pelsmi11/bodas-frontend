import type { Event } from "@/types";

export interface QrCardProps {
  event: Event | null;
  slug: string;
  uploadUrl: string;
  onSlugChange: (slug: string) => void;
}

export interface HeroSectionProps {
  slug: string;
}
