import type { Photo } from "@/types";

export const pick = <T,>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Distributes photos across columns. `photos` is newest-first, so the column is
 * picked by age (index from the oldest): a newly prepended photo never moves the
 * photos already on the wall to another column.
 */
export const buildColumns = (photos: Photo[], count = 4): Photo[][] => {
  const cols: Photo[][] = Array.from({ length: count }, () => []);
  const last = photos.length - 1;
  photos.forEach((p, i) => cols[(last - i) % count].push(p));
  return cols;
}

/** Positive modulo: keeps a scroll offset inside [0, period). */
export const wrapOffset = (offset: number, period: number): number => {
  if (period <= 0) return 0;
  return ((offset % period) + period) % period;
}

/** Max user boost in px/s, either direction. */
export const MAX_BOOST = 2400;
/** Time constant (s) of the boost's exponential decay back to the base speed. */
export const BOOST_DECAY_S = 0.6;

/** Clamps a user boost and decays it toward 0 over `dt` seconds. */
export const stepBoost = (boost: number, dt: number): number => {
  const clamped = Math.max(-MAX_BOOST, Math.min(MAX_BOOST, boost));
  const next = clamped * Math.exp(-dt / BOOST_DECAY_S);
  return Math.abs(next) < 0.5 ? 0 : next;
}

/** Column count for a viewport width, matching Tailwind's sm/md/lg breakpoints. */
export const columnCountFor = (width: number): number => {
  if (width >= 1024) return 4;
  if (width >= 768) return 3;
  if (width >= 640) return 2;
  return 1;
}
