import { describe, expect, it } from "vitest";
import type { Photo } from "@/types";
import { MAX_BOOST, buildColumns, columnCountFor, stepBoost, wrapOffset } from ".";

const photo = (id: string): Photo => ({ id, imageUrl: `https://x/${id}.jpg`, uploadedAt: null });
const ids = (cols: Photo[][]) => cols.map((c) => c.map((p) => p.id));

describe("buildColumns", () => {
  it("keeps existing photos in their column when a new one is prepended", () => {
    const before = buildColumns([photo("c"), photo("b"), photo("a")], 2);
    const after = buildColumns([photo("d"), photo("c"), photo("b"), photo("a")], 2);
    const columnOf = (cols: Photo[][], id: string) => cols.findIndex((c) => c.some((p) => p.id === id));
    for (const id of ["a", "b", "c"]) expect(columnOf(after, id)).toBe(columnOf(before, id));
  });

  it("places every photo exactly once across the requested columns", () => {
    const cols = buildColumns(["5", "4", "3", "2", "1"].map(photo), 3);
    expect(cols).toHaveLength(3);
    expect(ids(cols).flat().sort()).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("puts everything in one column on mobile", () => {
    expect(ids(buildColumns(["b", "a"].map(photo), 1))).toEqual([["b", "a"]]);
  });
});

describe("wrapOffset", () => {
  it("wraps positive and negative offsets into [0, period)", () => {
    expect(wrapOffset(250, 100)).toBe(50);
    expect(wrapOffset(-30, 100)).toBe(70);
    expect(wrapOffset(42, 0)).toBe(0);
  });
});

describe("stepBoost", () => {
  it("decays toward zero and clamps to MAX_BOOST", () => {
    expect(stepBoost(1000, 0.1)).toBeLessThan(1000);
    expect(stepBoost(1000, 0.1)).toBeGreaterThan(0);
    expect(stepBoost(-1000, 0.1)).toBeGreaterThan(-1000);
    expect(stepBoost(1e9, 0)).toBe(MAX_BOOST);
    expect(stepBoost(1000, 10)).toBe(0);
  });
});

describe("columnCountFor", () => {
  it("matches the sm/md/lg breakpoints", () => {
    expect([390, 640, 800, 1440].map(columnCountFor)).toEqual([1, 2, 3, 4]);
  });
});
