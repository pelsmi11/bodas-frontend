import { useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/services/admin.service";
import type { AdminEvent, EventInput } from "@/types/admin";
import { useAdminAction } from "./useAdminAction";

export const useEventHeader = (event: AdminEvent, onChanged: () => void) => {
  const [editing, setEditing] = useState(false);
  const { busy, run } = useAdminAction();
  const uploadUrl = `${window.location.origin}/event/${event.token}/upload`;

  const act = async (action: () => Promise<unknown>, success: string) => {
    const ok = await run(action, success);
    if (ok) onChanged();
    return ok;
  };
  const save = async (input: EventInput) => {
    if (await act(() => adminApi.updateEvent(event.id, input), "Cambios guardados")) setEditing(false);
  };
  const activate = () => act(() => adminApi.setEventActive(event.id, true), "Boda activada");
  const deactivate = () => act(() => adminApi.setEventActive(event.id, false), "Boda desactivada");
  const renewQr = () => act(() => adminApi.regenerateToken(event.id), "Código QR renovado");
  const copyLink = () =>
    navigator.clipboard.writeText(uploadUrl).then(
      () => toast.success("Enlace copiado"),
      () => toast.error(`No se pudo copiar. El enlace es ${uploadUrl}`),
    );

  return {
    busy,
    uploadUrl,
    editing,
    startEditing: () => setEditing(true),
    stopEditing: () => setEditing(false),
    save,
    activate,
    deactivate,
    renewQr,
    copyLink,
  };
};
