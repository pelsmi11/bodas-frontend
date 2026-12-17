import { cn } from "@/lib/utils";
import { useEventPhotos } from "../hooks";
import type { EventSectionProps } from "../interfaces";
import { PHOTO_FILTERS } from "../utils/constants";
import { EmptyState } from "./EmptyState";
import { LoadState } from "./LoadState";
import { Pager } from "./Pager";
import { PhotoSheet } from "./PhotoSheet";

export const EventPhotos = ({ eventId }: EventSectionProps) => {
  const photos = useEventPhotos(eventId);

  return (
    <>
      <div className="mb-4 flex gap-1 overflow-x-auto p-0.5">
        {PHOTO_FILTERS.map(([status, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={photos.status === status}
            onClick={() => photos.setStatus(status)}
            className={cn(
              "min-h-11 rounded-full px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring",
              photos.status === status
                ? "bg-foreground font-medium text-background"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <LoadState loading={photos.loading} error={photos.error} onRetry={photos.reload} />
      {photos.data?.content.length === 0 && (
        <EmptyState title="Sin fotos">
          {photos.status ? "No hay fotos con este filtro." : "Comparte el QR para recibir las primeras."}
        </EmptyState>
      )}
      {photos.data && photos.data.content.length > 0 && (
        <>
          <PhotoSheet
            eventId={eventId}
            photos={photos.data.content}
            showStatus={photos.status === ""}
            onChanged={photos.reload}
          />
          <Pager page={photos.data} onPage={photos.setPage} />
        </>
      )}
    </>
  );
};
