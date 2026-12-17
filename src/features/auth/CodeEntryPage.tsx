import { Heart } from "lucide-react";
import { CodeEntry } from "./components";

const CodeEntryPage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-soft px-5 py-10">
      <p className="mb-6 flex items-center gap-2 text-primary">
        <Heart className="size-6 fill-primary" aria-hidden="true" />
        <span className="font-display text-3xl italic">Petals</span>
      </p>
      <div className="w-full max-w-md">
        <CodeEntry />
      </div>
    </main>
  );
};

export default CodeEntryPage;
