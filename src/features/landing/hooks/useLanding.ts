import { useState } from "react";
import { useEvent } from "@/hooks/useEvent";

export function useLanding() {
  const [slug, setSlug] = useState("demo");
  const { event } = useEvent(slug);
  const uploadUrl = `${window.location.origin}/e/${slug}`;

  return { slug, setSlug, event, uploadUrl };
}
