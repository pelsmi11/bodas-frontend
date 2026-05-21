import { Heart } from "lucide-react";
import { HeroSection, QrCard, HowItWorksSection } from "./components";
import { useLanding } from "./hooks";

export default function LandingPage() {
  const { slug, setSlug, event, uploadUrl } = useLanding();

  return (
    <main className="min-h-screen">
      <section className="px-6 pt-16 pb-12 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-primary mb-8">
          <Heart className="size-5 fill-primary" />
          <span className="font-display italic text-xl">Petals</span>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <HeroSection slug={slug} />
          <QrCard
            event={event}
            slug={slug}
            uploadUrl={uploadUrl}
            onSlugChange={setSlug}
          />
        </div>
      </section>

      <HowItWorksSection />
    </main>
  );
}
