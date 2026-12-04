import { useMarqueeColumn } from "../hooks";
import type { MarqueeColumnProps } from "../interfaces";
import { PhotoCard } from "./PhotoCard";

const SET_CLASS = "flex flex-col gap-2 sm:gap-3";

export const MarqueeColumn = (props: MarqueeColumnProps) => {
  const { photos } = props;
  const { viewportRef, firstSetRef, secondSetRef, trackRef, loop } = useMarqueeColumn(props);

  return (
    <div ref={viewportRef} className="relative h-full overflow-hidden rounded-2xl sm:rounded-3xl">
      <div
        ref={trackRef}
        className={`${SET_CLASS} will-change-transform`}
      >
        <div ref={firstSetRef} className={SET_CLASS}>
          {photos.map((p) => <PhotoCard key={p.id} photo={p} />)}
        </div>
        {loop && (
          <div ref={secondSetRef} className={SET_CLASS} aria-hidden="true">
            {photos.map((p) => <PhotoCard key={p.id} photo={p} decorative />)}
          </div>
        )}
      </div>
    </div>
  );
}
