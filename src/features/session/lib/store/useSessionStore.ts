import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { randomUuid } from '@/lib/uuid'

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
          set({ guestUuid: randomUuid(), isInitialized: true })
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

