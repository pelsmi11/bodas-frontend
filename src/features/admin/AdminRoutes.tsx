import { Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "./components";
import { ActivityPage, EventDetailPage, EventsPage, PendingPage, TeamPage } from "./pages";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<PendingPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
