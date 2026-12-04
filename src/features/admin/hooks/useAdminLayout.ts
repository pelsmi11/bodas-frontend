import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthFlow, useAuthSessionState } from "@/features/auth/hooks";

/** Visual guard only: the backend enforces ROLE_ADMIN (FR-016). */
export const useAdminLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { status, role } = useAuthSessionState();
  const { endSession } = useAuthFlow();

  useEffect(() => {
    if (status === "anonymous" || (status === "authenticated" && role !== "ADMIN")) {
      navigate("/", { replace: true });
    }
  }, [status, role, navigate]);

  const logout = async () => {
    await endSession();
    navigate("/", { replace: true });
  };

  return { restoring: status === "restoring", allowed: status === "authenticated" && role === "ADMIN", pathname, logout };
};
