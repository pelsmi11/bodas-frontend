import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useCodeEntry } from "../hooks";

/** Code/QR entry for users without events (FR-004 last branch). */
export const CodeEntry = () => {
  const { value, setValue, handleSubmit } = useCodeEntry();

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="rounded-3xl border border-border bg-card p-6 shadow-soft"
      aria-labelledby="code-entry-title"
    >
      <h1 id="code-entry-title" className="font-display text-3xl text-foreground">
        Entrar a una boda
      </h1>
      <p id="code-entry-hint" className="mt-2 text-sm text-muted-foreground">
        Escribe el código que te dieron los novios, como abc-defg-hij, o vuelve a escanear el QR.
      </p>
      <label htmlFor="wedding-code" className="mt-5 mb-1.5 block text-sm font-medium">
        Código de la boda
      </label>
      <Input
        id="wedding-code"
        name="wedding-code"
        required
        aria-describedby="code-entry-hint"
        placeholder="abc-defg-hij"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        data-1p-ignore
        data-lpignore="true"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="mb-3 h-12 rounded-2xl text-lg tracking-wide"
      />
      <Button type="submit" className="h-12 w-full rounded-full py-3">
        Entrar
      </Button>
    </form>
  );
};
