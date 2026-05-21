import { QRCodeSVG } from "qrcode.react";
import { QrCode } from "lucide-react";
import { QR_FG_COLOR } from "../utils/constants";
import type { QrCardProps } from "../interfaces";

export function QrCard({ event, slug, uploadUrl, onSlugChange }: QrCardProps) {
  return (
    <div className="animate-float-in [animation-delay:120ms]">
      <div className="relative">
        <div className="absolute inset-0 bg-romance rounded-3xl rotate-3 opacity-40 blur-2xl" />
        <div className="relative bg-card rounded-3xl p-8 shadow-petal border border-border">
          <div className="text-center">
            <p className="font-display italic text-2xl text-primary">
              {event?.title ?? "Tu evento"}
            </p>
            {event?.subtitle && (
              <p className="text-sm text-muted-foreground mt-1">{event.subtitle}</p>
            )}
          </div>

          <div className="mt-6 aspect-square rounded-2xl bg-romance flex items-center justify-center p-6">
            {slug ? (
              <QRCodeSVG
                value={uploadUrl}
                size={280}
                fgColor={QR_FG_COLOR}
                bgColor="transparent"
                level="M"
              />
            ) : (
              <QrCode className="size-24 text-primary animate-shimmer" />
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <label className="block text-xs uppercase tracking-widest text-muted-foreground">
              Código del evento
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) =>
                onSlugChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              className="w-full px-4 py-2 rounded-full bg-muted border border-border font-body text-center focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-center text-muted-foreground break-all">
              {uploadUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
