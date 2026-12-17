import { describe, expect, it } from "vitest";
import type { AdminPhoto } from "@/types/admin";
import { axisLabels, isUrlExpiring, moderationNote, toUploadBuckets, uploaderLabel, urlExpiresAt } from ".";

const photo = (extra: Partial<AdminPhoto>): AdminPhoto => ({
  id: "p",
  status: "REJECTED",
  userName: null,
  guestUuid: null,
  eventId: 1,
  uploadedAt: null,
  moderationDetails: null,
  imageUrl: "",
  thumbnailUrl: "",
  ...extra,
});

describe("moderationNote", () => {
  it("says nothing for approved photos", () => {
    expect(
      moderationNote(photo({ status: "APPROVED", moderationDetails: { reason: "Approved by Rekognition" } })),
    ).toBeNull();
  });

  it("translates every Rekognition label and rounds the confidence", () => {
    const reason = "Rejected by Rekognition: Middle Finger (75.0%), Weapon Violence (62.4%), Brand New Label (90%)";
    expect(moderationNote(photo({ moderationDetails: { reason } }))).toBe(
      "Motivo: dedo medio (75 %), violencia con armas (62 %), Brand New Label (90 %)",
    );
  });

  it("keeps a reason written by a person and names a manual rejection", () => {
    expect(moderationNote(photo({ moderationDetails: { reason: "Foto repetida" } }))).toBe("Motivo: Foto repetida");
    expect(moderationNote(photo({ moderationDetails: { source: "admin-manual" } }))).toBe("Rechazada por el equipo");
  });
});

describe("uploaderLabel", () => {
  it("prefers the name, then the device", () => {
    expect(uploaderLabel(photo({ userName: "Ana", guestUuid: "1234abcd-x" }))).toBe("Ana");
    expect(uploaderLabel(photo({ guestUuid: "1234abcd-x" }))).toBe("Anónimo 1234abcd");
    expect(uploaderLabel(photo({}))).toBeNull();
  });
});

describe("presigned URL expiry", () => {
  const url = "https://s3/a.jpg?X-Amz-Date=20261216T100000Z&X-Amz-Expires=3600&X-Amz-Signature=x";

  it("reads when the link stops working", () => {
    expect(urlExpiresAt(url)).toBe(Date.UTC(2026, 11, 16, 11));
    expect(urlExpiresAt("https://s3/a.jpg")).toBeNull();
    expect(urlExpiresAt("not a url")).toBeNull();
  });

  it("counts a link as expiring five minutes early", () => {
    expect(isUrlExpiring(url, Date.UTC(2026, 11, 16, 10, 54))).toBe(false);
    expect(isUrlExpiring(url, Date.UTC(2026, 11, 16, 10, 56))).toBe(true);
    expect(isUrlExpiring("https://s3/a.jpg")).toBe(false);
  });
});

describe("axisLabels", () => {
  const hours = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ start: new Date(2026, 5, 1, 18 + index), uploads: 0 }));

  it("labels every bar of a short chart", () => {
    expect(axisLabels(hours(3), "hour")).toEqual(["1 jun, 18 h", "19 h", "20 h"]);
  });

  it("keeps at most six evenly spaced labels and repeats the date when the day changes", () => {
    const labels = axisLabels(hours(12), "hour");
    expect(labels).toHaveLength(12);
    expect(labels.filter(Boolean)).toEqual(["1 jun, 18 h", "20 h", "22 h", "2 jun, 0 h", "2 h", "4 h"]);
  });

  it("adds the last bar only when it is not next to the previous label", () => {
    expect(axisLabels(hours(14), "hour").at(-1)).toBeNull();
    expect(axisLabels(hours(15), "hour").filter(Boolean)).toEqual([
      "1 jun, 18 h",
      "21 h",
      "2 jun, 0 h",
      "3 h",
      "6 h",
      "8 h",
    ]);
  });
});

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
