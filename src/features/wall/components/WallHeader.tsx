import { QRCodeSVG } from "qrcode.react";
import { QR_FG_COLOR } from "../utils/constants";
import type { WallHeaderProps } from "../interfaces";

export const WallHeader = ({ event, photoCount, uploadUrl }: WallHeaderProps) => {
  return (
    <header className="absolute top-0 inset-x-0 z-30 p-3 sm:p-5 lg:p-8 flex items-start justify-between pointer-events-none">
      <div className="bg-background/70 backdrop-blur-md rounded-xl sm:rounded-2xl px-3 sm:px-5 py-2 sm:py-3 border border-border shadow-soft pointer-events-auto max-w-[55%] sm:max-w-none">
        <p className="uppercase text-[9px] sm:text-[10px] tracking-[0.3em] sm:tracking-[0.4em] text-muted-foreground">
          En vivo
        </p>
        <h1 className="font-display text-xl sm:text-3xl lg:text-4xl text-primary italic leading-tight truncate">
          {event.name}
        </h1>
        {event.description && (
          <p className="hidden sm:block text-xs text-muted-foreground">{event.description}</p>
        )}
      </div>

      <div className="flex flex-col items-end gap-2 sm:gap-3 pointer-events-auto">
        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-background/70 backdrop-blur-md border border-border shadow-soft">
          <span className="size-1.5 sm:size-2 rounded-full bg-primary animate-shimmer" />
          <span className="text-xs sm:text-sm">{photoCount} recuerdos</span>
        </div>
        <div className="bg-card border border-border rounded-xl sm:rounded-2xl p-2 sm:p-3 shadow-petal w-20 sm:w-28 lg:w-32 text-center">
          <QRCodeSVG
            value={uploadUrl}
            size={104}
            fgColor={QR_FG_COLOR}
            bgColor="#ffffff"
            level="M"
            className="w-full aspect-square"
          />
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
            Escanea
          </p>
        </div>
      </div>
    </header>
  );
}
