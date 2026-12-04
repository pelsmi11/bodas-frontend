import { Copy, Pencil, Power, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { QR_FG_COLOR } from "@/features/landing/utils/constants";
import { useEventHeader } from "../hooks";
import type { EventHeaderProps } from "../interfaces";
import { formatWeekdayTime } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";
import { EventDate } from "./EventDate";
import { EventForm } from "./EventForm";
import { Panel } from "./Panel";

export const EventHeader = ({ event, onChanged }: EventHeaderProps) => {
  const header = useEventHeader(event, onChanged);

  return (
    <Panel className="mb-8 mt-2 flex flex-col gap-8 md:flex-row md:items-start">
      <motion.div
        key={header.editing ? "form" : "details"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-w-0 flex-1"
      >
        {header.editing ? (
          <>
            <h1 className="mb-4 text-3xl">Editar boda</h1>
            <EventForm
              event={event}
              busy={header.busy}
              submitLabel="Guardar cambios"
              onSubmit={(input) => void header.save(input)}
              onCancel={header.stopEditing}
            />
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <EventDate iso={event.eventDate} />
              <div className="min-w-0">
                <h1 className="break-words text-4xl italic text-primary">{event.name}</h1>
                {event.eventDate && (
                  <p className="mt-1 text-sm text-muted-foreground">{formatWeekdayTime(event.eventDate)}</p>
                )}
              </div>
            </div>
            {event.description && <p className="mt-5 max-w-prose whitespace-pre-line">{event.description}</p>}
            <p className="mt-5 text-sm text-muted-foreground">
              {event.isActive
                ? "Activa: los invitados pueden entrar y subir fotos."
                : "Desactivada: los invitados no pueden entrar."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <AdminButton variant="secondary" onClick={header.startEditing}>
                <Pencil aria-hidden="true" /> Editar
              </AdminButton>
              {event.isActive ? (
                <ConfirmButton
                  disabled={header.busy}
                  question="¿Cerrar el acceso?"
                  onConfirm={() => void header.deactivate()}
                >
                  <Power aria-hidden="true" /> Desactivar
                </ConfirmButton>
              ) : (
                <AdminButton disabled={header.busy} onClick={() => void header.activate()}>
                  <Power aria-hidden="true" /> Activar
                </AdminButton>
              )}
            </div>
          </>
        )}
      </motion.div>
      <div className="flex flex-col items-center gap-3 border-t border-border pt-6 md:w-56 md:border-l md:border-t-0 md:pl-8 md:pt-0">
        <QRCodeSVG
          value={header.uploadUrl}
          fgColor={QR_FG_COLOR}
          level="M"
          className="h-auto w-40"
          title="QR para subir fotos"
        />
        <AdminButton variant="secondary" className="w-full" onClick={() => void header.copyLink()}>
          <Copy aria-hidden="true" /> Copiar enlace
        </AdminButton>
        <ConfirmButton
          className="w-full whitespace-normal"
          disabled={header.busy}
          question="¿Anular el QR actual?"
          onConfirm={() => void header.renewQr()}
        >
          <RefreshCw aria-hidden="true" /> Renovar QR
        </ConfirmButton>
      </div>
    </Panel>
  );
};
