import { useParams } from "react-router-dom";
import { Heart } from "lucide-react";
import { HeroSection, QrCard, HowItWorksSection } from "./components";
import { useLanding } from "./hooks";

const LandingPage = () => {
  const { eventToken } = useParams<{ eventToken: string }>();
  const { event, uploadUrl, loading, error } = useLanding(eventToken ?? "");

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center">Cargando…</main>;
  }

  if (!event) {
    return (
      <main className="min-h-screen flex items-center justify-center text-muted-foreground">
        {error || "Evento no encontrado"}
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <section className="px-6 pt-16 pb-12 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-primary mb-8">
          <Heart className="size-5 fill-primary" />
          <span className="font-display italic text-xl">Petals</span>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <HeroSection eventToken={eventToken ?? ""} />
          <QrCard
            event={event}
            uploadUrl={uploadUrl}
          />
        </div>
      </section>

      <HowItWorksSection />
    </main>
  );
}

export default LandingPage;
