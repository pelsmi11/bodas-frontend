import { Upload, Check, Loader2 } from "lucide-react";
import type { UploadFormProps } from "../interfaces";

export const UploadForm = ({
  uploading,
  done,
  error,
  hasFile,
  sessionReady,
  onSubmit,
}: UploadFormProps) => {
  return (
    <>
      {error && (
        <p className="mt-3 text-sm text-destructive text-center">{error}</p>
      )}

      <button
        onClick={onSubmit}
        disabled={!hasFile || uploading || !sessionReady}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {uploading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Subiendo…
          </>
        ) : done ? (
          <>
            <Check className="size-4" /> Pendiente de moderación
          </>
        ) : (
          <>
            <Upload className="size-4" /> Compartir foto
          </>
        )}
      </button>
    </>
  );
}
