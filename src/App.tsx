import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { EventCodeRoute, SessionProvider } from "@/features/session";
import AuthPage from "@/features/auth/AuthPage";
import CodeEntryPage from "@/features/auth/CodeEntryPage";
import EventSelectorPage from "@/features/auth/EventSelectorPage";
import { AuthSessionProvider, SessionRestorer } from "@/features/auth/components";
import LandingPage from "@/features/landing/LandingPage";
import UploadPage from "@/features/upload/UploadPage";
import WallPage from "@/features/wall/WallPage";

// Guests never download the admin panel.
const AdminRoutes = lazy(() => import("@/features/admin/AdminRoutes"));

const App = () => {
  return (
    <SessionProvider>
      <AuthSessionProvider>
        <SessionRestorer />
        <Routes>
          {/* FR-001: unified auth experience at the root */}
          <Route path="/" element={<AuthPage />} />
          <Route path="/auth/select" element={<EventSelectorPage />} />
          <Route path="/auth/code-entry" element={<CodeEntryPage />} />
          {/* Visual guard only — the backend enforces ROLE_ADMIN (FR-016) */}
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<p className="p-10 text-center text-muted-foreground">Cargando panel…</p>}>
                <AdminRoutes />
              </Suspense>
            }
          />
          <Route path="/event/:eventToken" element={<EventCodeRoute />}>
            <Route index element={<LandingPage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="wall" element={<WallPage />} />
          </Route>
        </Routes>
      </AuthSessionProvider>
    </SessionProvider>
  );
};

export default App;
