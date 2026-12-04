import { useInitializeSession } from '../hooks'

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  useInitializeSession()

  return <>{children}</>
}
