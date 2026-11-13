import * as React from "react"

import { StorageKey, storage } from "@/hooks/use-storage"
import { authClient } from "@/lib/auth-client"

import { startRoute, type StartRoute } from "../lib/start-route"

export function useStartRoute(): StartRoute | null {
  const session = authClient.useSession()
  const [onboarded, setOnboarded] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    void storage.get(StorageKey.ONBOARDING_COMPLETED, false).then(setOnboarded)
  }, [])

  return startRoute(session, onboarded)
}
