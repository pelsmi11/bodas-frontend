import type { AuthView } from "../../interfaces";

export const redirectTarget = (
  session: { role: string; events: { eventToken: string }[] },
  returnTo?: string | null,
  originEventToken?: string | null,
): string => {
  if (session.role === "ADMIN") return returnTo?.startsWith("/admin") ? returnTo : "/admin";
  // Guests come to share photos: the event's upload page, never its presentation page.
  if (originEventToken) return `/event/${originEventToken}/upload`;
  if (returnTo) return returnTo;
  if (session.events.length === 1) return `/event/${session.events[0].eventToken}/upload`;
  if (session.events.length > 1) return "/auth/select";
  return "/auth/code-entry";
};

export const readOriginEventToken = (): string | null => {
  return new URLSearchParams(window.location.search).get("eventToken");
};

export const readAuthParams = (search: string): { view: AuthView; returnTo: string | null } => {
  const params = new URLSearchParams(search);
  const returnTo = params.get("returnTo");
  return {
    view: (params.get("view") as AuthView | null) ?? "login",
    // In-app paths only: "//host" and "/\\host" would leave the site.
    returnTo: returnTo && /^\/(?![/\\])/.test(returnTo) ? returnTo : null,
  };
};
