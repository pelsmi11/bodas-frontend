import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/types";
import {
  DEMO_IMAGES,
  DEMO_INTERVAL_MS,
  HERO_DISPLAY_MS,
  MAX_PHOTOS,
  SEED_COUNT,
} from "../utils/constants";

export const useDemoMode = (isDemo: boolean) => {
  const [demoEvent] = useState({
    eventToken: "demo",
    name: "Ana & Carlos",
    eventDate: "2026-05-08T18:00:00Z",
    description: "Modo demostración · 8 de mayo",
  });
  const [demoPhotos, setDemoPhotos] = useState<Photo[]>(() =>
    Array.from({ length: SEED_COUNT }, (_, index) => ({
      id: `seed-${index}`,
      imageUrl: DEMO_IMAGES[index % DEMO_IMAGES.length],
      uploadedAt: new Date(Date.now() - index * 60_000).toISOString(),
    })),
  );
  const [demoLatest, setDemoLatest] = useState<Photo | null>(null);
  const heroTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showHero = useCallback((p: Photo) => {
    setDemoLatest(p);
    if (heroTimer.current) clearTimeout(heroTimer.current);
    heroTimer.current = setTimeout(() => setDemoLatest(null), HERO_DISPLAY_MS);
  }, []);

  useEffect(() => {
    if (!isDemo) return;

    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * DEMO_IMAGES.length);
      const p: Photo = {
        id: `live-${Date.now()}`,
        imageUrl: DEMO_IMAGES[idx],
        uploadedAt: new Date().toISOString(),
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
