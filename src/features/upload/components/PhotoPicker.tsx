import { Camera } from "lucide-react";
import type { PhotoPickerProps } from "../interfaces";

export const PhotoPicker = ({ preview, inputRef, onPick }: PhotoPickerProps) => {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">Tu foto</span>
      <div
        onClick={() => inputRef.current?.click()}
        className="mt-2 cursor-pointer aspect-[4/5] rounded-2xl bg-romance/60 border-2 border-dashed border-border flex items-center justify-center overflow-hidden relative"
      >
        {preview ? (
          <img src={preview} alt="Vista previa" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center px-6">
            <Camera className="size-12 text-primary mx-auto" />
            <p className="mt-3 font-display text-xl text-primary">Toma o elige una foto</p>
            <p className="text-xs text-muted-foreground mt-1">Toca para abrir la cámara</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}
