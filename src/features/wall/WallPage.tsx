import { WallHeader, MarqueeGrid, HeroReveal, EmptyWall } from "./components";
import { useWallPage } from "./hooks";

const WallPage = () => {
  const { event, photos, hero, uploadUrl, columns, loading, eventError, photosError } = useWallPage();

  if (loading) {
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

  if (photosError) {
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
