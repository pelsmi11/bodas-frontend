import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo, UploadPhotoParams } from "@/types";
import {
  getPhotosByEventId,
  uploadPhoto,
} from "@/services/photos.service";

export const usePhotos = (eventId: string | undefined) => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [latestPhoto, setLatestPhoto] = useState<Photo | null>(null);
  const heroTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!eventId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    getPhotosByEventId(eventId)
      .then((data) => {
        if (!cancelled) setPhotos(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Error al cargar fotos");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const showHero = useCallback((photo: Photo) => {
    setLatestPhoto(photo);
    if (heroTimer.current) clearTimeout(heroTimer.current);
    heroTimer.current = setTimeout(() => setLatestPhoto(null), 4500);
  }, []);

  const addPhoto = useCallback(
    async (params: UploadPhotoParams) => {
      const photo = await uploadPhoto(params);
      setPhotos((prev) => [photo, ...prev].slice(0, 120));
      showHero(photo);
      return photo;
    },
    [showHero],
  );

  useEffect(() => {
    return () => {
      if (heroTimer.current) clearTimeout(heroTimer.current);
    };
  }, []);

  return { photos, loading, error, latestPhoto, addPhoto, showHero, setPhotos };
}
