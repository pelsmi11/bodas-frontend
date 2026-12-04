import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEventForm } from "../hooks";
import type { EventFormProps } from "../interfaces";
import { AdminButton } from "./AdminButton";

export const EventForm = ({ event, busy, submitLabel, onSubmit, onCancel }: EventFormProps) => {
  const form = useEventForm(event, onSubmit);

  return (
    <form onSubmit={form.submit} className="max-w-xl space-y-4">
      <label className="block text-sm font-medium">
        Nombre
        <Input
          className="mt-1 h-11"
          required
          pattern=".*\S.*"
          maxLength={255}
          value={form.name}
          onChange={(e) => form.setName(e.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        Fecha y hora
        {/* The API cannot clear a date once set. */}
        <Input
          className="mt-1 h-11"
          type="datetime-local"
          required={Boolean(event?.eventDate)}
          value={form.date}
          onChange={(e) => form.setDate(e.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        Descripción
        <Textarea
          className="mt-1"
          maxLength={1000}
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
        />
      </label>
      <div className="flex gap-2">
        <AdminButton type="submit" disabled={busy}>
          {submitLabel}
        </AdminButton>
        <AdminButton variant="ghost" onClick={onCancel}>
          Cancelar
        </AdminButton>
      </div>
    </form>
  );
};
