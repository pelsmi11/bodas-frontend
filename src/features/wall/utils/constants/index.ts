export const QR_FG_COLOR = "#3a1f3d";
export const DEMO_INTERVAL_MS = 15_000;
export const HERO_DISPLAY_MS = 4500;
export const MAX_PHOTOS = 120;
export const SEED_COUNT = 100;

export const DEMO_IMAGES = Array.from(
  { length: 18 },
  (_, i) => `https://picsum.photos/seed/wall${i}/600/800`,
);

/** Base auto-scroll speed in px/s for the first column; each next column is a little faster. */
export const BASE_SPEED = 24;
export const SPEED_STEP = 4;
