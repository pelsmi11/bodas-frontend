import { useEffect, useState } from "react";
import type { AdminPhoto } from "@/types/admin";
import { isUrlExpiring } from "../utils/functions";

/**
 * Photo links are presigned and stop working after an hour. A failed image whose link expired
 * reloads the list (fresh links); one that fails for another reason shows a placeholder.
 */
export const usePhotoImages = (photos: AdminPhoto[], reload: () => void) => {
  // Failed URLs: a reload brings new ones, so old failures stop matching by themselves.
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    // Back from another tab or a sleeping laptop: refresh before the person sees broken images.
    const refreshIfExpired = () => {
      if (document.visibilityState === "visible" && photos.some((photo) => isUrlExpiring(photo.thumbnailUrl))) {
        reload();
      }
    };
    document.addEventListener("visibilitychange", refreshIfExpired);
    return () => document.removeEventListener("visibilitychange", refreshIfExpired);
  }, [photos, reload]);

  const onError = (url: string) => {
    if (isUrlExpiring(url)) reload();
    else setFailed((current) => (current.includes(url) ? current : [...current, url]));
  };

  return { isBroken: (url: string) => failed.includes(url), onError };
};
