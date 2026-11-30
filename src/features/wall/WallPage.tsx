import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useEvent } from "@/hooks/useEvent";
import { usePhotos } from "@/hooks/usePhotos";
import { WallHeader, MarqueeGrid, HeroReveal, EmptyWall } from "./components";
import { useColumnCount, useDemoMode } from "./hooks";
import { buildColumns } from "./utils/functions";

const WallPage = () => {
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

  if (!isDemo && (eventLoading || photosLoading)) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Cargando muro…</p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{eventError || "Evento no encontrado"}</p>
      </main>
    );
  }

  if (!isDemo && photosError) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-destructive">{photosError}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden relative">
      <WallHeader event={event} photoCount={photos.length} uploadUrl={uploadUrl} />
      {photos.length === 0 ? <EmptyWall /> : <MarqueeGrid columns={columns} />}
      <HeroReveal hero={hero} />
    </main>
  );
}

export default WallPage;
