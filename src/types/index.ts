export interface Event {
  eventToken: string;
  name: string;
  eventDate: string | null;
  description: string | null;
}

export interface Photo {
  id: string;
  imageUrl: string;
  uploadedAt: string | null;
}

export interface UploadPhotoParams {
  eventToken: string;
  guestId: string;
  file: File;
}

export interface PhotoConfirmation {
  photoId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
}
