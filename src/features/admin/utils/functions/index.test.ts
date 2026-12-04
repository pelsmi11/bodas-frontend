import { describe, expect, it } from "vitest";
import { toUploadBuckets } from ".";

describe("toUploadBuckets", () => {
  it("handles events without uploads", () => {
    expect(toUploadBuckets([]).buckets).toEqual([]);
  });

  it("fills the empty hours of a short event", () => {
    const { unit, buckets } = toUploadBuckets([
      { hour: "2026-06-01T18:00:00Z", uploads: 2 },
      { hour: "2026-06-01T21:00:00Z", uploads: 5 },
    ]);
    expect(unit).toBe("hour");
    expect(buckets.map((bucket) => bucket.uploads)).toEqual([2, 0, 0, 5]);
  });

  it("groups long events by day and keeps the last 31", () => {
    const { unit, buckets } = toUploadBuckets([
      { hour: "2026-01-01T12:00:00Z", uploads: 1 },
      { hour: "2026-03-01T12:00:00Z", uploads: 3 },
      { hour: "2026-03-01T13:00:00Z", uploads: 4 },
    ]);
    expect(unit).toBe("day");
    expect(buckets).toHaveLength(31);
    expect(buckets.at(-1)?.uploads).toBe(7);
  });
});
