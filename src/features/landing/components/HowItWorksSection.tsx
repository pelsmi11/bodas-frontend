import { Heart } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "../utils/constants";

export const HowItWorksSection = () => {
  return (
    <>
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <h2 className="font-display text-4xl md:text-5xl text-center mb-12">
          Tres pasos. <em className="text-primary">Cero fricción.</em>
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((s) => (
            <div
              key={s.n}
              className="bg-card border border-border rounded-2xl p-6 shadow-soft"
            >
              <p className="font-display text-5xl text-primary/40 italic">{s.n}</p>
              <h3 className="mt-2 text-2xl">{s.t}</h3>
              <p className="mt-2 text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center py-10 text-sm text-muted-foreground">
        Hecho con <Heart className="inline size-3 fill-primary text-primary" /> para tu día especial
      </footer>
    </>
  );
}
