import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useCodeEntry } from "../hooks";

/** Code/QR entry for users without events (FR-004 last branch). */
export const CodeEntry = () => {
  const { value, setValue, handleSubmit } = useCodeEntry();

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-border bg-card p-6 shadow-soft" aria-label="Ingresar código de evento">
      <h2 className="font-display text-2xl text-foreground">Entrar a un evento</h2>
      <p className="mt-1 text-sm text-muted-foreground">Escribe el código o vuelve a escanear el QR</p>
      <label htmlFor="event-code" className="mt-4 mb-1 block text-xs uppercase tracking-widest text-muted-foreground">
        Código
      </label>
      <Input id="event-code" required value={value} onChange={(e) => setValue(e.target.value)} className="mb-2 h-11 rounded-2xl" />
      <Button type="submit" className="h-12 w-full rounded-full py-3">
        Entrar
      </Button>
    </form>
  );
};
