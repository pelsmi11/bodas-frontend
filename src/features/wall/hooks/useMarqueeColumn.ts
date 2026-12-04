import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MarqueeColumnProps } from "../interfaces";
import type { WallTrack } from "./useWallMotion";

export const useMarqueeColumn = ({ photos, direction, speed, registerTrack }: MarqueeColumnProps) => {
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

  const trackRef = useCallback((el: HTMLElement | null) => {
    track.current.el = el;
  }, []);

  return { viewportRef, firstSetRef, secondSetRef, trackRef, loop };
};
