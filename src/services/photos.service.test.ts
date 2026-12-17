// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiPost, apiGet } = vi.hoisted(() => ({
  apiPost: vi.fn(),
  apiGet: vi.fn(),
}));

vi.mock("@/lib/axios", () => ({
  bodasApi: { get: apiGet, post: apiPost },
  bodasApiBaseUrl: "http://localhost:8080/api",
  unwrapApiResponse: <T,>(response: { data: { data: T } }) => response.data.data,
  getApiErrorMessage: (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback,
}));

import {
  getPhotosByEventToken,
  parsePhotoEvent,
  uploadPhoto,
  validatePhoto,
} from "./photos.service";

const file = new File(["photo"], "photo.jpg", { type: "image/jpeg" });

describe("photos service", () => {
  beforeEach(() => {
    apiPost.mockReset();
    apiGet.mockReset();
    vi.restoreAllMocks();
  });

  it("maps the public feed contract to the UI model", async () => {
    apiGet.mockResolvedValue({
      data: { data: [{ photoId: "photo-1", imageUrl: "https://signed", uploadedAt: null }] },
    });

    await expect(getPhotosByEventToken("event token")).resolves.toEqual([
      { id: "photo-1", imageUrl: "https://signed", uploadedAt: null },
    ]);
    expect(apiGet).toHaveBeenCalledWith("/v1/events/event%20token/feed");
  });

  it("uploads to S3 before confirming the photo", async () => {
    apiPost
      .mockResolvedValueOnce({ data: { data: { uploadUrl: "https://s3-upload", s3Key: "uploads/key" } } })
      .mockResolvedValueOnce({ data: { data: { photoId: "photo-1", status: "PENDING" } } });
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 200 }));

    await expect(uploadPhoto({ eventToken: "event", guestId: "guest", file })).resolves.toEqual({
      photoId: "photo-1",
      status: "PENDING",
    });

    expect(fetchMock).toHaveBeenCalledWith("https://s3-upload", {
      method: "PUT",
      headers: { "Content-Type": "image/jpeg" },
      body: file,
    });
    expect(apiPost).toHaveBeenNthCalledWith(2, "/v1/photos/confirm", {
      eventToken: "event",
      guestId: "guest",
      s3Key: "uploads/key",
    });
  });

  it("does not confirm when S3 rejects the upload", async () => {
    apiPost.mockResolvedValueOnce({
      data: { data: { uploadUrl: "https://s3-upload", s3Key: "uploads/key" } },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 403 }));

    await expect(uploadPhoto({ eventToken: "event", guestId: "guest", file }))
      .rejects.toThrow("No se pudo enviar la foto");
    expect(apiPost).toHaveBeenCalledTimes(1);
  });

  it("validates type and size before upload", () => {
    expect(validatePhoto(new File(["x"], "photo.gif", { type: "image/gif" }))).toContain("JPEG");
    const oversized = new File([new Uint8Array(25 * 1024 * 1024 + 1)], "large.jpg", {
      type: "image/jpeg",
    });
    expect(validatePhoto(oversized)).toContain("25 MiB");
  });

  it("parses and validates SSE photo events", () => {
    expect(parsePhotoEvent('{"photoId":"photo-1","imageUrl":"https://signed","uploadedAt":null}'))
      .toEqual({ id: "photo-1", imageUrl: "https://signed", uploadedAt: null });
    expect(() => parsePhotoEvent('{"photoId":"photo-1"}')).toThrow("Invalid photo event");
  });
});
