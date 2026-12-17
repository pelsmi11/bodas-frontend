import { Copy, KeyRound, Pencil, Power } from "lucide-react";
import { motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { QR_FG_COLOR } from "@/features/landing/utils/constants";
import { useEventHeader } from "../hooks";
import type { EventHeaderProps } from "../interfaces";
import { formatWeekdayTime } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmDialog } from "./ConfirmDialog";
import { EventDate } from "./EventDate";
import { EventForm } from "./EventForm";
import { Panel } from "./Panel";

export const EventHeader = ({ event, onChanged }: EventHeaderProps) => {
  const header = useEventHeader(event, onChanged);

  return (
    <Panel className="mb-8 mt-2 flex flex-col gap-8 lg:flex-row lg:items-start">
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
                <AdminButton variant="outline" disabled={header.busy} onClick={header.askDeactivate}>
                  <Power aria-hidden="true" /> Desactivar
                </AdminButton>
              ) : (
                <AdminButton disabled={header.busy} onClick={() => void header.activate()}>
                  <Power aria-hidden="true" /> Activar
                </AdminButton>
              )}
            </div>
          </>
        )}
      </motion.div>
      <div className="flex flex-col items-center gap-3 border-t border-border pt-6 lg:w-60 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <QRCodeSVG
          value={header.uploadUrl}
          fgColor={QR_FG_COLOR}
          level="M"
          className="h-auto w-40"
          title="QR para subir fotos"
        />
        <p className="text-center">
          <span className="block text-sm text-muted-foreground">Código de la boda</span>
          <span className="text-2xl tracking-wider tabular-nums">{event.token}</span>
        </p>
        <div className="grid w-full max-w-xs gap-2">
          <AdminButton variant="secondary" onClick={() => void header.copyLink()}>
            <Copy aria-hidden="true" /> Copiar enlace
          </AdminButton>
          <AdminButton variant="secondary" onClick={() => void header.copyCode()}>
            <Copy aria-hidden="true" /> Copiar código
          </AdminButton>
        </div>
        {/* Apart from the copy buttons: changing the code breaks every QR already handed out. */}
        <div className="mt-3 w-full max-w-xs border-t border-border pt-4">
          <AdminButton
            variant="ghost"
            className="w-full text-muted-foreground"
            disabled={header.busy}
            onClick={header.askChangeCode}
          >
            <KeyRound aria-hidden="true" /> Cambiar código
          </AdminButton>
        </div>
      </div>
      {header.confirming === "code" && (
        <ConfirmDialog
          title="¿Cambiar el código?"
          confirmLabel="Cambiar código"
          onConfirm={header.confirm}
          onClose={header.closeConfirm}
        >
          <p>
            El QR, el enlace y el código <span className="whitespace-nowrap text-foreground">{event.token}</span>{" "}
            dejarán de funcionar, también los que ya imprimiste o compartiste. Tendrás que repartir los nuevos.
          </p>
        </ConfirmDialog>
      )}
      {header.confirming === "deactivate" && (
        <ConfirmDialog
          title="¿Desactivar la boda?"
          confirmLabel="Desactivar"
          onConfirm={header.confirm}
          onClose={header.closeConfirm}
        >
          <p>
            Los invitados no podrán entrar ni subir fotos, y el muro no se podrá abrir, hasta que la actives de
            nuevo. Las fotos ya subidas se conservan.
          </p>
        </ConfirmDialog>
      )}
    </Panel>
  );
};
