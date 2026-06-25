import { Upload, Check, Loader2 } from "lucide-react";
import type { UploadFormProps } from "../interfaces";

export const UploadForm = ({
  name,
  message,
  uploading,
  done,
  error,
  hasFile,
  onNameChange,
  onMessageChange,
  onSubmit,
}: UploadFormProps) => {
  return (
    <>
      <div className="mt-5 flex flex-col gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Tu nombre"
          maxLength={40}
          className="w-full px-4 py-3 rounded-full bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <textarea
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Un mensaje para los novios (opcional)"
          maxLength={140}
          rows={2}
          className="w-full px-4 py-3 rounded-2xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      {error && (
        <p className="mt-3 text-sm text-destructive text-center">{error}</p>
      )}

      <button
        onClick={onSubmit}
        disabled={!hasFile || uploading}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {uploading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Subiendo…
          </>
        ) : done ? (
          <>
            <Check className="size-4" /> ¡Enviada!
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
