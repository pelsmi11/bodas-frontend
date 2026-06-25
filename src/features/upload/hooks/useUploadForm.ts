import { useRef, useState } from "react";
import { uploadPhoto } from "@/services/photos.service";
import { LOCALSTORAGE_NAME_KEY, SUCCESS_DISPLAY_MS } from "../utils/constants";

export const useUploadForm = (eventId: string | undefined) => {
  const [name, setName] = useState(
    () => localStorage.getItem(LOCALSTORAGE_NAME_KEY) ?? "",
  );
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const onPick = (f: File | null) => {
    setFile(f);
    setError("");
    if (f) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview("");
    }
  };

  const submit = async () => {
    if (!file || !eventId) return;
    setUploading(true);
    setError("");
    try {
      localStorage.setItem(LOCALSTORAGE_NAME_KEY, name);
      await uploadPhoto({
        event_id: eventId,
        file,
        uploader_name: name.trim(),
        message: message.trim(),
      });
      setDone(true);
      setFile(null);
      setPreview("");
      setMessage("");
      if (inputRef.current) inputRef.current.value = "";
      setTimeout(() => setDone(false), SUCCESS_DISPLAY_MS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Algo salió mal");
    } finally {
      setUploading(false);
    }
  };

  return {
    name,
    setName,
    message,
    setMessage,
    file,
    preview,
    uploading,
    done,
    error,
    inputRef,
    onPick,
    submit,
  };
}
