import {
  bodasApi,
  bodasApiBaseUrl,
  getApiErrorMessage,
  unwrapApiResponse,
} from "@/lib/axios";
import { toModeratablePhoto } from "@/lib/photo";
import type {
  ApiResponse,
  Photo,
  PhotoConfirmation,
  UploadPhotoParams,
} from "@/types";

interface PresignedUpload {
  uploadUrl: string;
  s3Key: string;
}

interface PhotoFeedItem {
  photoId: string;
  imageUrl: string;
  uploadedAt: string | null;
  width?: number | null;
  height?: number | null;
}

export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_SIZE_BYTES = 25 * 1024 * 1024;

export async function getPhotosByEventToken(eventToken: string): Promise<Photo[]> {
  try {
    const response = await bodasApi.get<ApiResponse<PhotoFeedItem[]>>(
      `/v1/events/${encodeURIComponent(eventToken)}/feed`,
    );
    return unwrapApiResponse(response).map(toPhoto);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "No se pudieron cargar las fotos"), { cause: error });
  }
}

export function parsePhotoEvent(data: string): Photo {
  const item = JSON.parse(data) as Partial<PhotoFeedItem>;
  if (!item.photoId || !item.imageUrl) {
    throw new Error("Invalid photo event");
  }
  return toPhoto({
    photoId: item.photoId,
    imageUrl: item.imageUrl,
    uploadedAt: item.uploadedAt ?? null,
    width: item.width,
    height: item.height,
  });
}

function toPhoto(item: PhotoFeedItem): Photo {
  const hasSize = typeof item.width === "number" && typeof item.height === "number" && item.width > 0 && item.height > 0;
  return {
    id: item.photoId,
    imageUrl: item.imageUrl,
    uploadedAt: item.uploadedAt,
    ...(hasSize ? { width: item.width as number, height: item.height as number } : {}),
  };
}

export function getEventStreamUrl(eventToken: string): string {
  return `${bodasApiBaseUrl}/v1/events/${encodeURIComponent(eventToken)}/stream`;
}

export function validatePhoto(file: File): string | null {
  if (!ALLOWED_PHOTO_TYPES.includes(file.type as (typeof ALLOWED_PHOTO_TYPES)[number])) {
    return "Elige una imagen JPEG, PNG o WebP";
  }
  if (file.size <= 0) {
    return "La foto está vacía";
  }
  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return "La foto no puede superar 25 MiB";
  }
  return null;
}

export async function uploadPhoto(params: UploadPhotoParams): Promise<PhotoConfirmation> {
  const file = await toModeratablePhoto(params.file);

  let upload: PresignedUpload;
  try {
    const response = await bodasApi.post<ApiResponse<PresignedUpload>>(
      "/v1/photos/presigned-url",
      {
        eventToken: params.eventToken,
        guestId: params.guestId,
        fileName: file.name,
        contentType: file.type,
      },
    );
    upload = unwrapApiResponse(response);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "No se pudo preparar la subida"), { cause: error });
  }

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(upload.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
  } catch (error) {
    throw new Error("No se pudo enviar la foto a S3", { cause: error });
  }
  if (!uploadResponse.ok) {
    throw new Error("S3 rechazó la subida de la foto");
  }

  try {
    const response = await bodasApi.post<ApiResponse<PhotoConfirmation>>(
      "/v1/photos/confirm",
      {
        eventToken: params.eventToken,
        guestId: params.guestId,
        s3Key: upload.s3Key,
      },
    );
    return unwrapApiResponse(response);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "La foto subió, pero no se pudo confirmar"), { cause: error });
  }
}
