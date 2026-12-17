import { Navigate, Outlet } from "react-router-dom";
import { useEventCodeRoute } from "../hooks/useEventCodeRoute";

/** /event/ABCDEFGHIJ/wall becomes /event/abc-defg-hij/wall, like Meet links. */
export const EventCodeRoute = () => {
  const canonical = useEventCodeRoute();
  return canonical ? <Navigate to={canonical} replace /> : <Outlet />;
};
