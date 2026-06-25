import { useEvent } from "@/hooks/useEvent";

export const useLanding = (eventToken: string) => {
  const { event } = useEvent(eventToken);
  const uploadUrl = `${window.location.origin}/event/${eventToken}/upload`;

  return { event, uploadUrl };
}
