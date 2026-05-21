import type { Event, Photo } from "@/types";

export interface WallHeaderProps {
  event: Event;
  photoCount: number;
  uploadUrl: string;
}

export interface MarqueeGridProps {
  columns: Photo[][];
}

export interface MarqueeColumnProps {
  photos: Photo[];
  direction: "up" | "down";
  speed: number;
}

export interface PhotoCardProps {
  photo: Photo;
  duplicateIndex: number;
}

export interface HeroRevealProps {
  hero: Photo | null;
}
