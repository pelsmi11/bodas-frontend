import type { RefObject } from "react";

export interface PhotoPickerProps {
  preview: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (file: File | null) => void;
}

export interface UploadFormProps {
  name: string;
  message: string;
  uploading: boolean;
  done: boolean;
  error: string;
  hasFile: boolean;
  onNameChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onSubmit: () => void;
}
