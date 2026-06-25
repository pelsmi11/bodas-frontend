import { useSessionStore } from '../lib/store/useSessionStore'

export const useGuestUuid = () => {
  const guestUuid = useSessionStore((s) => s.guestUuid)
  return { guestUuid }
}
