// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { toModeratablePhoto } from "./photo";

const stubCanvas = (blob: Blob | null) => {
  const bitmap = { width: 8192, height: 4096, close: vi.fn() };
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    fillRect: vi.fn(),
    drawImage,
  } as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => callback(blob));
  return { bitmap, drawImage };
};

describe("toModeratablePhoto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps the original JPEG and PNG within the limit", async () => {
    for (const type of ["image/jpeg", "image/png"]) {
      const file = new File(["x"], "photo", { type });
      await expect(toModeratablePhoto(file)).resolves.toBe(file);
    }
  });

  it("converts WebP to a scaled JPEG", async () => {
    const { bitmap, drawImage } = stubCanvas(new Blob(["jpeg"], { type: "image/jpeg" }));
    const result = await toModeratablePhoto(new File(["x"], "my.photo.webp", { type: "image/webp" }));
    expect(result.name).toBe("my.photo.jpg");
    expect(result.type).toBe("image/jpeg");
    expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 4096, 2048);
  });

  it("converts photos above 15 MB", async () => {
    stubCanvas(new Blob(["jpeg"], { type: "image/jpeg" }));
    const large = new File([new Uint8Array(15_000_001)], "large.png", { type: "image/png" });
    expect((await toModeratablePhoto(large)).name).toBe("large.jpg");
  });

  it("reports photos that cannot be converted", async () => {
    stubCanvas(null);
    await expect(toModeratablePhoto(new File(["x"], "a.webp", { type: "image/webp" })))
      .rejects.toThrow("No se pudo procesar");
  });
});
