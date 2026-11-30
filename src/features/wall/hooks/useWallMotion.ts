import { useCallback, useEffect, useRef, type RefObject } from "react";
import { stepBoost, wrapOffset } from "../utils/functions";

/** Mutable per-column state, owned by the column and read by the shared frame loop. */
export interface WallTrack {
  el: HTMLElement | null;
  /** +1 scrolls content up, -1 scrolls it down. */
  dir: 1 | -1;
  /** Auto-scroll speed in px/s. */
  base: number;
  /** Height of one photo set including its gap; the loop wraps at this distance. */
  period: number;
  /** False when the photos do not fill the column: no loop, no motion. */
  active: boolean;
  offset: number;
}

/** px/s of boost added per wheel pixel. */
const WHEEL_GAIN = 6;
/** px/s of boost per keypress. */
const KEY_STEP = 600;
const MAX_FRAME_S = 0.1;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Advances one column by `dt` seconds and returns its new wrapped offset. */
export const advanceOffset = (track: WallTrack, boost: number, dt: number, reduced: boolean): number => {
  const speed = (reduced ? 0 : track.base) + boost;
  return wrapOffset(track.offset + track.dir * speed * dt, track.period);
};

/**
 * One requestAnimationFrame loop drives every wall column through transforms
 * (no React re-render per frame). Wheel, vertical drag and arrow keys add a
 * "boost" that speeds up (or, when negative, reverses) each column's own
 * alternating direction, then decays back to the base speed.
 * With prefers-reduced-motion the base speed is 0; user input still moves it.
 */
export const useWallMotion = (surfaceRef: RefObject<HTMLElement | null>) => {
  const tracks = useRef(new Set<WallTrack>());
  const boost = useRef(0);
  const dragging = useRef<{ y: number; t: number } | null>(null);

  const registerTrack = useCallback((track: WallTrack) => {
    tracks.current.add(track);
    return () => {
      tracks.current.delete(track);
    };
  }, []);

  useEffect(() => {
    let reduced = prefersReducedMotion();
    const media = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    const onMediaChange = () => { reduced = prefersReducedMotion(); };
    media?.addEventListener?.("change", onMediaChange);

    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, MAX_FRAME_S);
      last = now;
      // While dragging, the boost follows the finger; it only decays after release.
      if (!dragging.current) boost.current = stepBoost(boost.current, dt);
      for (const track of tracks.current) {
        if (!track.el) continue;
        if (!track.active) {
          if (track.offset !== 0) track.offset = 0;
          track.el.style.transform = "";
          continue;
        }
        track.offset = advanceOffset(track, boost.current, dt, reduced);
        track.el.style.transform = `translate3d(0, ${-track.offset}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      media?.removeEventListener?.("change", onMediaChange);
    };
  }, []);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      boost.current += event.deltaY * unit * WHEEL_GAIN;
    };
    const onPointerDown = (event: PointerEvent) => {
      dragging.current = { y: event.clientY, t: event.timeStamp };
      surface.setPointerCapture?.(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      const drag = dragging.current;
      if (!drag) return;
      const dt = Math.max((event.timeStamp - drag.t) / 1000, 1 / 120);
      // Dragging up (negative dy) pushes the wall forward, like scrolling down.
      boost.current = stepBoost(-(event.clientY - drag.y) / dt, 0);
      dragging.current = { y: event.clientY, t: event.timeStamp };
    };
    const endDrag = () => { dragging.current = null; };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === " " || event.key === "PageDown") boost.current += KEY_STEP;
      else if (event.key === "ArrowUp" || event.key === "PageUp") boost.current -= KEY_STEP;
      else return;
      event.preventDefault();
    };

    surface.addEventListener("wheel", onWheel, { passive: false });
    surface.addEventListener("pointerdown", onPointerDown);
    surface.addEventListener("pointermove", onPointerMove);
    surface.addEventListener("pointerup", endDrag);
    surface.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      surface.removeEventListener("wheel", onWheel);
      surface.removeEventListener("pointerdown", onPointerDown);
      surface.removeEventListener("pointermove", onPointerMove);
      surface.removeEventListener("pointerup", endDrag);
      surface.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [surfaceRef]);

  return { registerTrack };
};
