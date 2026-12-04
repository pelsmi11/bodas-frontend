import { useState, type FormEvent } from "react";
import type { AdminEvent, EventInput } from "@/types/admin";
import { toLocalInput } from "../utils/functions";

export const useEventForm = (event: AdminEvent | undefined, onSubmit: (input: EventInput) => void) => {
  const [name, setName] = useState(event?.name ?? "");
  const [date, setDate] = useState(toLocalInput(event?.eventDate ?? null));
  const [description, setDescription] = useState(event?.description ?? "");

  const submit = (formEvent: FormEvent) => {
    formEvent.preventDefault();
    onSubmit({
      name: name.trim(),
      eventDate: date ? new Date(date).toISOString() : null,
      description: description.trim(),
    });
  };

  return { name, setName, date, setDate, description, setDescription, submit };
};
