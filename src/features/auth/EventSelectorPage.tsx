import AuthPage from "./AuthPage";
import { EventSelector } from "./components";
import { useAuthSessionState } from "./hooks";

const EventSelectorPage = () => {
  const { events, status } = useAuthSessionState();
  if (status !== "authenticated") {
    return <AuthPage />;
  }
  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <EventSelector events={events} />
      </div>
    </main>
  );
};

export default EventSelectorPage;
