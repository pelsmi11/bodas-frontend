import { useEffect, useRef, useState } from "react";
import { useSessionStore } from "@/features/session";
import { uploadPhoto, validatePhoto } from "@/services/photos.service";
import { SUCCESS_DISPLAY_MS } from "../utils/constants";

export const useUploadForm = (eventToken: string | undefined) => {
  const guestUuid = useSessionStore((state) => state.guestUuid);
  const isSessionReady = useSessionStore((state) => state.isInitialized);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  const onPick = (selectedFile: File | null) => {
    setDone(false);
    setError("");
    if (!selectedFile) {
      setFile(null);
      setPreview("");
      return;
    }

    const validationError = validatePhoto(selectedFile);
    if (validationError) {
      setFile(null);
      setPreview("");
      setError(validationError);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const submit = async () => {
    if (!file || !eventToken) return;
    if (!isSessionReady || !guestUuid) {
      setError("La sesión del invitado aún no está lista");
      return;
    }

    setUploading(true);
    setDone(false);
    setError("");
    try {
      await uploadPhoto({ eventToken, guestId: guestUuid, file });
      setDone(true);
      setFile(null);
      setPreview("");
      if (inputRef.current) inputRef.current.value = "";
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => setDone(false), SUCCESS_DISPLAY_MS);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Algo salió mal");
    } finally {
      setUploading(false);
    }
  };

  return {
    file,
    preview,
    uploading,
    done,
    error,
    isSessionReady,
    inputRef,
    onPick,
    submit,
  };
};
