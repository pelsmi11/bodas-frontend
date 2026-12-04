// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Photo } from "@/types";

const { getPhotosByEventToken } = vi.hoisted(() => ({
  getPhotosByEventToken: vi.fn(),
}));

vi.mock("@/services/photos.service", () => ({
  getPhotosByEventToken,
  getEventStreamUrl: (token: string) => `http://api/v1/events/${token}/stream`,
  parsePhotoEvent: (data: string): Photo => {
    const item = JSON.parse(data) as { photoId: string; imageUrl: string; uploadedAt: string | null };
    return { id: item.photoId, imageUrl: item.imageUrl, uploadedAt: item.uploadedAt };
  },
}));

import { usePhotos } from "./usePhotos";

class MockEventSource {
  static instances: MockEventSource[] = [];
  onopen: (() => void) | null = null;
  closed = false;
  readonly url: string;
  private listeners = new Map<string, (event: MessageEvent<string>) => void>();

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  addEventListener(name: string, listener: EventListenerOrEventListenerObject) {
    this.listeners.set(name, listener as (event: MessageEvent<string>) => void);
  }

  emit(name: string, data: string) {
    this.listeners.get(name)?.(new MessageEvent(name, { data }));
  }

  close() {
    this.closed = true;
  }
}

const photo = (id: string): Photo => ({ id, imageUrl: `https://signed/${id}`, uploadedAt: null });

describe("usePhotos", () => {
  beforeEach(() => {
    getPhotosByEventToken.mockReset();
    MockEventSource.instances = [];
    vi.stubGlobal("EventSource", MockEventSource);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the snapshot and deduplicates live photos", async () => {
    getPhotosByEventToken.mockResolvedValue([photo("one")]);
    const { result, unmount } = renderHook(() => usePhotos("event"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    const stream = MockEventSource.instances[0];
    act(() => {
      stream.emit("new-photo", JSON.stringify({
        photoId: "two",
        imageUrl: "https://signed/two",
        uploadedAt: null,
      }));
      stream.emit("new-photo", JSON.stringify({
        photoId: "two",
        imageUrl: "https://signed/two",
        uploadedAt: null,
      }));
    });

    expect(result.current.photos.map((item) => item.id)).toEqual(["two", "one"]);
    unmount();
    expect(stream.closed).toBe(true);
  });

  it("drops a removed photo from the wall and the reveal", async () => {
    getPhotosByEventToken.mockResolvedValue([photo("one")]);
    const { result } = renderHook(() => usePhotos("event"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    const stream = MockEventSource.instances[0];

    act(() => stream.emit("new-photo", '{"photoId":"two","imageUrl":"https://signed/two","uploadedAt":null}'));
    expect(result.current.latestPhoto?.id).toBe("two");
    act(() => stream.emit("photo-removed", '{"photoId":"two"}'));

    expect(result.current.photos.map((item) => item.id)).toEqual(["one"]);
    expect(result.current.latestPhoto).toBeNull();
  });

  it("refreshes the snapshot after EventSource reconnects", async () => {
    getPhotosByEventToken
      .mockResolvedValueOnce([photo("one")])
      .mockResolvedValueOnce([photo("three")]);
    const { result } = renderHook(() => usePhotos("event"));
    await waitFor(() => expect(result.current.photos[0]?.id).toBe("one"));

    const stream = MockEventSource.instances[0];
    act(() => stream.onopen?.());
    act(() => stream.onopen?.());

    await waitFor(() => expect(result.current.photos[0]?.id).toBe("three"));
    expect(getPhotosByEventToken).toHaveBeenCalledTimes(2);
  });
});
