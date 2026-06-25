export interface Event {
  id: string;
  eventToken: string;
  title: string;
  subtitle: string | null;
}

export interface Photo {
  id: string;
  public_url: string;
  uploader_name: string | null;
  message: string | null;
  created_at: string;
}

export interface UploadPhotoParams {
  event_id: string;
  file: File;
  uploader_name: string;
  message: string;
}
