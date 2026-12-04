import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useEvent } from "@/hooks/useEvent";
import { usePhotos } from "@/hooks/usePhotos";
import { buildColumns } from "../utils/functions";
import { useColumnCount } from "./useColumnCount";
import { useDemoMode } from "./useDemoMode";

export const useWallPage = () => {
  const { eventToken } = useParams<{ eventToken: string }>();
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get("demo") === "1";

  const { event: realEvent, loading: eventLoading, error: eventError } = useEvent(
    isDemo ? "" : (eventToken ?? ""),
  );
  const { photos: realPhotos, loading: photosLoading, error: photosError, latestPhoto: realLatest } = usePhotos(
    isDemo ? undefined : eventToken,
  );
  const { demoEvent, demoPhotos, demoLatest } = useDemoMode(isDemo);

  const event = isDemo ? demoEvent : realEvent;
  const photos = isDemo ? demoPhotos : realPhotos;
  const hero = isDemo ? demoLatest : realLatest;

  const uploadUrl = `${window.location.origin}/event/${eventToken}/upload`;
  const columnCount = useColumnCount();
  const columns = useMemo(() => buildColumns(photos, columnCount), [photos, columnCount]);

  return {
    event,
    photos,
    hero,
    uploadUrl,
    columns,
    loading: !isDemo && (eventLoading || photosLoading),
    eventError,
    photosError: isDemo ? "" : photosError,
  };
};
