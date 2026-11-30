// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { useEffect, useRef } from "react";
import { advanceOffset, useWallMotion, type WallTrack } from "./useWallMotion";

let frames: FrameRequestCallback[] = [];
let now = 0;
const runFrame = (ms: number) => {
  now += ms;
  const pending = frames;
  frames = [];
  pending.forEach((cb) => cb(now));
};

const mockReducedMotion = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));

const newTrack = (): WallTrack => ({ el: document.createElement("div"), dir: 1, base: 100, period: 1000, active: true, offset: 0 });

const Harness = ({ track }: { track: WallTrack }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { registerTrack } = useWallMotion(ref);
  useEffect(() => registerTrack(track), [registerTrack, track]);
  return <div ref={ref} data-testid="surface" />;
};

beforeEach(() => {
  frames = [];
  now = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("advanceOffset", () => {
  it("moves each direction and wraps at the period", () => {
    const t = { ...newTrack(), offset: 990 };
    expect(advanceOffset(t, 0, 0.1, false)).toBeCloseTo(0);
    expect(advanceOffset({ ...t, dir: -1, offset: 5 }, 0, 0.1, false)).toBeCloseTo(995);
  });

  it("ignores the base speed with reduced motion but keeps user boost", () => {
    const t = newTrack();
    expect(advanceOffset(t, 0, 1, true)).toBe(0);
    expect(advanceOffset(t, 200, 1, true)).toBe(200);
  });
});

describe("useWallMotion", () => {
  it("auto-scrolls active tracks through transforms", () => {
    mockReducedMotion(false);
    const track = newTrack();
    const { getByTestId } = render(<Harness track={track} />);
    expect(getByTestId("surface")).toBeTruthy();
    act(() => { runFrame(0); runFrame(100); });
    expect(track.offset).toBeCloseTo(10);
    expect(track.el?.style.transform).toBe("translate3d(0, -10px, 0)");
  });

  it("stays still with reduced motion until the user scrolls", () => {
    mockReducedMotion(true);
    const track = newTrack();
    const { getByTestId } = render(<Harness track={track} />);
    act(() => { runFrame(0); runFrame(100); });
    expect(track.offset).toBe(0);
    act(() => {
      getByTestId("surface").dispatchEvent(new WheelEvent("wheel", { deltaY: 50, cancelable: true }));
      runFrame(100);
    });
    expect(track.offset).toBeGreaterThan(0);
  });

  it("does not move tracks that do not fill their column", () => {
    mockReducedMotion(false);
    const track = { ...newTrack(), active: false };
    render(<Harness track={track} />);
    act(() => { runFrame(0); runFrame(100); });
    expect(track.offset).toBe(0);
  });
});
