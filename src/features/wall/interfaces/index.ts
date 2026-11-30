import type { Event, Photo } from "@/types";
import type { WallTrack } from "../hooks/useWallMotion";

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
  /** Auto-scroll speed in px/s. */
  speed: number;
  registerTrack: (track: WallTrack) => () => void;
}

export interface PhotoCardProps {
  photo: Photo;
  /** Hidden loop copy: empty alt so screen readers skip it. */
  decorative?: boolean;
}

export interface HeroRevealProps {
  hero: Photo | null;
}
