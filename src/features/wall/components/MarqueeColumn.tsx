import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PhotoCard } from "./PhotoCard";
import type { WallTrack } from "../hooks/useWallMotion";
import type { MarqueeColumnProps } from "../interfaces";

const SET_CLASS = "flex flex-col gap-2 sm:gap-3";

export const MarqueeColumn = ({ photos, direction, speed, registerTrack }: MarqueeColumnProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const secondSetRef = useRef<HTMLDivElement>(null);
  const track = useRef<WallTrack>({ el: null, dir: 1, base: 0, period: 0, active: false, offset: 0 });
  // Loop (and render the hidden copy) only when one set is taller than the column.
  const [loop, setLoop] = useState(false);

  useEffect(() => registerTrack(track.current), [registerTrack]);

  useEffect(() => {
    track.current.dir = direction === "up" ? 1 : -1;
    track.current.base = speed;
  }, [direction, speed]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const first = firstSetRef.current;
    if (!viewport || !first) return;

    const measure = () => {
      const fills = first.offsetHeight > viewport.clientHeight;
      setLoop(fills);
      const second = secondSetRef.current;
      // Period = distance between the starts of the two sets, so the trailing gap is included.
      track.current.period = fills && second ? second.offsetTop - first.offsetTop : 0;
      track.current.active = fills && track.current.period > 0;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(first);
    return () => observer.disconnect();
  }, [loop, photos]);

  return (
    <div ref={viewportRef} className="relative h-full overflow-hidden rounded-2xl sm:rounded-3xl">
      <div
        ref={(el) => { track.current.el = el; }}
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
