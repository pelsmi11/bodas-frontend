import { useLocation, useParams } from "react-router-dom";
import { normalizeEventCode } from "@/lib/eventCode";

/** Path with the event code in its canonical form, or null when it already is. */
export const useEventCodeRoute = (): string | null => {
  const { eventToken = "" } = useParams<{ eventToken: string }>();
  const { pathname, search } = useLocation();
  const code = normalizeEventCode(eventToken);
  if (code === eventToken) return null;
  return pathname.replace(`/event/${encodeURIComponent(eventToken)}`, `/event/${encodeURIComponent(code)}`) + search;
};
