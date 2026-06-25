import { Link, useParams } from "react-router-dom";
import { Heart } from "lucide-react";
import { useEvent } from "@/hooks/useEvent";
import { PhotoPicker, UploadForm } from "./components";
import { useUploadForm } from "./hooks";

const UploadPage = () => {
  const { eventToken } = useParams<{ eventToken: string }>();
  const { event, loading: eventLoading } = useEvent(eventToken ?? "");
  const form = useUploadForm(event?.id);

  if (eventLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <p className="text-muted-foreground">Cargando…</p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Evento no encontrado</p>
          <Link to={`/event/${eventToken}`} className="text-primary underline">Volver al inicio</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8 max-w-md mx-auto">
      <Link to="/" className="inline-flex items-center gap-1.5 text-primary mb-6">
        <Heart className="size-4 fill-primary" />
        <span className="font-display italic text-lg">Petals</span>
      </Link>

      <header className="text-center mb-8 animate-float-in">
        <p className="uppercase text-xs tracking-[0.3em] text-muted-foreground">Bienvenido a</p>
        <h1 className="font-display text-4xl mt-2 text-primary italic">{event.title}</h1>
        {event.subtitle && (
          <p className="text-muted-foreground mt-1 text-sm">{event.subtitle}</p>
        )}
      </header>

      <div className="bg-card border border-border rounded-3xl p-6 shadow-soft animate-float-in [animation-delay:120ms]">
        <PhotoPicker
          preview={form.preview}
          inputRef={form.inputRef}
          onPick={form.onPick}
        />
        <UploadForm
          name={form.name}
          message={form.message}
          uploading={form.uploading}
          done={form.done}
          error={form.error}
          hasFile={!!form.file}
          onNameChange={form.setName}
          onMessageChange={form.setMessage}
          onSubmit={form.submit}
        />
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Tu foto aparecerá en la pantalla del salón en segundos
      </p>
    </main>
  );
}

export default UploadPage;
