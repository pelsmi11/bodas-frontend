import { useEvent } from "@/hooks/useEvent";

export const useLanding = (eventToken: string) => {
  const { event, loading, error } = useEvent(eventToken);
  const uploadUrl = `${window.location.origin}/event/${eventToken}/upload`;

  return { event, uploadUrl, loading, error };
}
