import type { RefObject } from "react";

export interface PhotoPickerProps {
  preview: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (file: File | null) => void;
}

export interface UploadFormProps {
  uploading: boolean;
  done: boolean;
  error: string;
  hasFile: boolean;
  sessionReady: boolean;
  onSubmit: () => void;
}
