// Moderation (Rekognition) only reads JPEG/PNG up to 15 MB; the backend enforces the same limit.
const MAX_UPLOAD_BYTES = 15_000_000;
// iOS Safari rejects canvases above ~16.7 MP.
const MAX_EDGE = 4096;

/** Returns the file untouched when it can be moderated; otherwise re-encodes it as JPEG. */
export async function toModeratablePhoto(file: File): Promise<File> {
  if (file.type !== "image/webp" && file.size <= MAX_UPLOAD_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    // JPEG has no alpha: flatten transparency onto white instead of black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob || blob.size > MAX_UPLOAD_BYTES) throw new Error("JPEG conversion failed");
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch (error) {
    throw new Error("No se pudo procesar la foto. Prueba con otra imagen", { cause: error });
  }
}
