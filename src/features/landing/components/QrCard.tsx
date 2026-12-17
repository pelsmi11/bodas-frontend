import { QRCodeSVG } from "qrcode.react";
import { QrCode } from "lucide-react";
import { QR_FG_COLOR } from "../utils/constants";
import type { QrCardProps } from "../interfaces";

export const QrCard = ({ event, uploadUrl }: QrCardProps) => {
  return (
    <div className="animate-float-in [animation-delay:120ms]">
      <div className="relative">
        <div className="absolute inset-0 bg-romance rounded-3xl rotate-3 opacity-40 blur-2xl" />
        <div className="relative bg-card rounded-3xl p-8 shadow-petal border border-border">
          <div className="text-center">
            <p className="font-display italic text-2xl text-primary">
              {event?.name ?? "Tu evento"}
            </p>
            {event?.description && (
              <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
            )}
          </div>

          <div className="mt-6 aspect-square rounded-2xl bg-romance flex items-center justify-center p-6">
            {uploadUrl ? (
              <QRCodeSVG
                value={uploadUrl}
                size={280}
                className="h-auto w-full max-w-[280px]"
                fgColor={QR_FG_COLOR}
                bgColor="transparent"
                level="M"
              />
            ) : (
              <QrCode className="size-24 text-primary animate-shimmer" />
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <p className="text-xs text-center text-muted-foreground break-all">
              {uploadUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
