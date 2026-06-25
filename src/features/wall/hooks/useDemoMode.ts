import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/types";
import { pick } from "../utils/functions";
import {
  DEMO_IMAGES,
  DEMO_INTERVAL_MS,
  DEMO_MSGS,
  DEMO_NAMES,
  HERO_DISPLAY_MS,
  MAX_PHOTOS,
  SEED_COUNT,
} from "../utils/constants";

export const useDemoMode = (isDemo: boolean) => {
  const [demoEvent] = useState({
    id: "demo",
    eventToken: "demo",
    title: "Ana & Carlos",
    subtitle: "Modo demostración · 8 de mayo",
  });
  const [demoPhotos, setDemoPhotos] = useState<Photo[]>([]);
  const [demoLatest, setDemoLatest] = useState<Photo | null>(null);
  const heroTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showHero = useCallback((p: Photo) => {
    setDemoLatest(p);
    if (heroTimer.current) clearTimeout(heroTimer.current);
    heroTimer.current = setTimeout(() => setDemoLatest(null), HERO_DISPLAY_MS);
  }, []);

  useEffect(() => {
    if (!isDemo) return;

    const seed: Photo[] = Array.from({ length: SEED_COUNT }, (_, i) => ({
      id: `seed-${i}`,
      public_url: DEMO_IMAGES[i % DEMO_IMAGES.length],
      uploader_name: pick(DEMO_NAMES),
      message: pick(DEMO_MSGS),
      created_at: new Date(Date.now() - i * 60_000).toISOString(),
    }));
    setDemoPhotos(seed);

    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * DEMO_IMAGES.length);
      const p: Photo = {
        id: `live-${Date.now()}`,
        public_url: DEMO_IMAGES[idx],
        uploader_name: pick(DEMO_NAMES),
        message: pick(DEMO_MSGS),
        created_at: new Date().toISOString(),
      };
      setDemoPhotos((prev) => [p, ...prev].slice(0, MAX_PHOTOS));
      showHero(p);
    }, DEMO_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      if (heroTimer.current) clearTimeout(heroTimer.current);
    };
  }, [isDemo, showHero]);

  return { demoEvent, demoPhotos, demoLatest };
}
