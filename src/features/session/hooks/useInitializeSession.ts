import { useEffect } from 'react'
import { useSessionStore } from '../lib/store/useSessionStore'

export const useInitializeSession = () => {
  const initializeGuestUuid = useSessionStore((s) => s.initializeGuestUuid)
  const isInitialized = useSessionStore((s) => s.isInitialized)

  useEffect(() => {
    if (!isInitialized) {
      initializeGuestUuid()
    }
  }, [isInitialized, initializeGuestUuid])
}
