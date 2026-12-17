import { useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/services/admin.service";
import type { AdminEvent, EventInput } from "@/types/admin";
import { useAdminAction } from "./useAdminAction";

export const useEventHeader = (event: AdminEvent, onChanged: () => void) => {
  const [editing, setEditing] = useState(false);
  // Changing the code and deactivating reach every guest, so they ask in a dialog first.
  const [confirming, setConfirming] = useState<"code" | "deactivate" | null>(null);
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
  const changeCode = () =>
    act(() => adminApi.regenerateToken(event.id), "Código cambiado: reparte el QR y el enlace nuevos");
  const copy = (text: string, what: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast.success(`${what} copiado`),
      () => toast.error(`No se pudo copiar. El ${what.toLowerCase()} es ${text}`),
    );

  return {
    busy,
    uploadUrl,
    editing,
    startEditing: () => setEditing(true),
    stopEditing: () => setEditing(false),
    save,
    activate,
    confirming,
    askChangeCode: () => setConfirming("code"),
    askDeactivate: () => setConfirming("deactivate"),
    closeConfirm: () => setConfirming(null),
    confirm: () => {
      setConfirming(null);
      void (confirming === "code" ? changeCode() : deactivate());
    },
    copyLink: () => copy(uploadUrl, "Enlace"),
    copyCode: () => copy(event.token, "Código"),
  };
};
