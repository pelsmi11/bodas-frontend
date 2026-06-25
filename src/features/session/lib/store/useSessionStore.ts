import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ISessionStore = {
  guestUuid: string
  isInitialized: boolean
  initializeGuestUuid: () => void
}

export const useSessionStore = create<ISessionStore>()(
  persist(
    (set, get) => ({
      guestUuid: '',
      isInitialized: false,
      initializeGuestUuid: () => {
        const current = get().guestUuid
        if (!current) {
          set({ guestUuid: crypto.randomUUID(), isInitialized: true })
        } else {
          set({ isInitialized: true })
        }
      },
    }),
    {
      name: 'petals-session',
      partialize: (state) => ({ guestUuid: state.guestUuid }),
    },
  ),
)

