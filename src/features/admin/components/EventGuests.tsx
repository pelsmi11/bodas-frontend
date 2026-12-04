import { motion } from "motion/react";
import { useEventGuests } from "../hooks";
import type { EventSectionProps } from "../interfaces";
import { deviceLabel, formatDate, listItem, photoCountLabel } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { ConfirmButton } from "./ConfirmButton";
import { EmptyState } from "./EmptyState";
import { LoadState } from "./LoadState";
import { Pager } from "./Pager";
import { Panel } from "./Panel";

export const EventGuests = ({ eventId }: EventSectionProps) => {
  const { data, error, loading, reload, busy, setPage, setBlocked } = useEventGuests(eventId);

  return (
    <>
      <p className="mb-4 max-w-prose text-sm text-muted-foreground">
        Bloquear impide subir fotos a esta boda desde ese dispositivo. No borra las fotos ya subidas, y
        alguien puede evadirlo borrando los datos de su navegador.
      </p>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data?.content.length === 0 && (
        <EmptyState title="Sin invitados">
          Aparecerán aquí cuando suban su primera foto o inicien sesión.
        </EmptyState>
      )}
      {data && data.content.length > 0 && (
        <>
          <Panel className="py-2 sm:py-2">
            <ul className="divide-y divide-border">
              {data.content.map((device, index) => (
                <motion.li
                  key={device.guestUuid}
                  {...listItem(index)}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{deviceLabel(device)}</p>
                    <p className="text-sm text-muted-foreground">
                      {photoCountLabel(device.photoCount)}, última actividad {formatDate(device.lastActive)}
                      {device.blockedAt && `. Bloqueado el ${formatDate(device.blockedAt)}`}
                    </p>
                  </div>
                  {device.blockedAt ? (
                    <AdminButton
                      variant="outline"
                      disabled={busy}
                      onClick={() => void setBlocked(device.guestUuid, false)}
                    >
                      Desbloquear
                    </AdminButton>
                  ) : (
                    <ConfirmButton
                      disabled={busy}
                      question="¿Bloquear?"
                      onConfirm={() => void setBlocked(device.guestUuid, true)}
                    >
                      Bloquear
                    </ConfirmButton>
                  )}
                </motion.li>
              ))}
            </ul>
          </Panel>
          <Pager page={data} onPage={setPage} />
        </>
      )}
    </>
  );
};
