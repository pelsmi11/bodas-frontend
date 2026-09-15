import { Routes, Route, useNavigate } from "react-router-dom";
import { SessionProvider } from "@/features/session";
import { AuthSessionProvider, useAuthSessionState } from "@/features/auth/lib/useAuthSession";
import { SessionRestorer } from "@/features/auth/lib/sessionRestore";
import { AuthPage } from "@/features/auth/components/AuthPage";
import { AdminShellPage } from "@/features/admin/AdminShellPage";
import { EventSelector, CodeEntry } from "@/features/auth/components/EventSelector";
import LandingPage from "@/features/landing/LandingPage";
import UploadPage from "@/features/upload/UploadPage";
import WallPage from "@/features/wall/WallPage";

const App = () => {
  const navigate = useNavigate();

  return (
    <SessionProvider>
      <AuthSessionProvider>
        <SessionRestorer navigateTo={(target) => navigate(target, { replace: true })} />
        <Routes>
          {/* FR-001: unified auth experience at the root */}
          <Route path="/" element={<AuthPage />} />
          <Route path="/auth/select" element={<EventSelectorRoute />} />
          <Route path="/auth/code-entry" element={<CodeEntryRoute />} />
          {/* Visual guard only — the backend enforces ROLE_ADMIN (FR-016) */}
          <Route path="/admin" element={<AdminShellPage />} />
          <Route path="/event/:eventToken" element={<LandingPage />} />
          <Route path="/event/:eventToken/upload" element={<UploadPage />} />
          <Route path="/event/:eventToken/wall" element={<WallPage />} />
        </Routes>
      </AuthSessionProvider>
    </SessionProvider>
  );
};

function EventSelectorRoute() {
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
}

function CodeEntryRoute() {
  return (
    <main className="min-h-screen bg-gradient-soft px-5 py-10">
      <div className="mx-auto w-full max-w-md">
        <CodeEntry />
      </div>
    </main>
  );
}

export default App;
