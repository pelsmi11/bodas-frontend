import { useSessionStore } from "@/features/session/lib/store/useSessionStore";
import { randomUuid } from "@/lib/uuid";

/**
 * FR-010/T5: mints a fresh guestUuid for future anonymous activity — used
 * ONLY after logout when the bootstrap contract returned rotateGuestUuid=true
 * (account A/B case). The previous identity and its data stay untouched.
 */
export function rotateGuestUuid(): string {
  const fresh = randomUuid();
  useSessionStore.setState({ guestUuid: fresh, isInitialized: true });
  return fresh;
}
