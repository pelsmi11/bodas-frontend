import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/types";
import {
  getEventStreamUrl,
  getPhotosByEventToken,
  parsePhotoEvent,
} from "@/services/photos.service";

const MAX_PHOTOS = 120;

interface PhotosState {
  token: string;
  photos: Photo[];
  error: string;
}

export const usePhotos = (eventToken: string | undefined) => {
  const [state, setState] = useState<PhotosState>({ token: "", photos: [], error: "" });
  const [latestPhoto, setLatestPhoto] = useState<Photo | null>(null);
  const heroTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showHero = useCallback((photo: Photo) => {
    setLatestPhoto(photo);
    if (heroTimer.current) clearTimeout(heroTimer.current);
    heroTimer.current = setTimeout(() => setLatestPhoto(null), 4500);
  }, []);

  useEffect(() => {
    if (!eventToken) return;

    let cancelled = false;
    let hasOpened = false;

    const refreshFeed = async () => {
      try {
        const photos = await getPhotosByEventToken(eventToken);
        if (!cancelled) {
          setState({ token: eventToken, photos: photos.slice(0, MAX_PHOTOS), error: "" });
        }
      } catch (refreshError) {
        if (!cancelled) {
          setState({
            token: eventToken,
            photos: [],
            error: refreshError instanceof Error ? refreshError.message : "Error al cargar fotos",
          });
        }
      }
    };

    void refreshFeed();

    const eventSource = new EventSource(getEventStreamUrl(eventToken));
    eventSource.onopen = () => {
      if (hasOpened) void refreshFeed();
      hasOpened = true;
    };
    eventSource.addEventListener("new-photo", (event) => {
      try {
        const photo = parsePhotoEvent(event.data);
        setState((current) => ({
          token: eventToken,
          error: "",
          photos: [
            photo,
            ...(current.token === eventToken ? current.photos : []).filter(
              (candidate) => candidate.id !== photo.id,
            ),
          ].slice(0, MAX_PHOTOS),
        }));
        showHero(photo);
      } catch {
        // Ignore malformed events and keep the stream alive.
      }
    });

    eventSource.addEventListener("photo-removed", (event) => {
      try {
        const { photoId } = JSON.parse(event.data) as { photoId: string };
        setState((current) => ({
          ...current,
          photos: current.photos.filter((candidate) => candidate.id !== photoId),
        }));
        setLatestPhoto((current) => (current?.id === photoId ? null : current));
      } catch {
        // Ignore malformed events and keep the stream alive.
      }
    });

    return () => {
      cancelled = true;
      eventSource.close();
    };
  }, [eventToken, showHero]);

  useEffect(() => {
    return () => {
      if (heroTimer.current) clearTimeout(heroTimer.current);
    };
  }, []);

  if (!eventToken) return { photos: [], loading: false, error: "", latestPhoto: null };
  const isCurrentToken = state.token === eventToken;
  return {
    photos: isCurrentToken ? state.photos : [],
    loading: !isCurrentToken,
    error: isCurrentToken ? state.error : "",
    latestPhoto,
  };
};
