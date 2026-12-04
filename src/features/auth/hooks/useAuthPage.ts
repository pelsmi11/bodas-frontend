import { useLocation } from "react-router-dom";
import { readAuthParams, readOriginEventToken, redirectTarget } from "../utils/functions";
import { useAuthSessionState } from "./useAuthSession";

export const useAuthPage = () => {
  const { search } = useLocation();
  const { status, role, events } = useAuthSessionState();
  const { view, returnTo } = readAuthParams(search);

  return {
    view,
    returnTo,
    restoring: status === "restoring",
    /** Where someone already signed in belongs; null shows the forms. */
    target:
      status === "authenticated" && role
        ? redirectTarget({ role, events }, returnTo, readOriginEventToken())
        : null,
  };
};
