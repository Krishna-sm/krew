import { useQueryClient } from "@tanstack/react-query"
import * as React from "react"

import { authClient } from "@/lib/auth-client"

import { themeQueryKeys, useMeThemeQuery } from "../api/theme-api"
import { useAppTheme } from "./mobile-theme-provider"

export function ThemeServerSync() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id ?? null
  const { data } = useMeThemeQuery(userId)
  const { hydrateFromServer, clearUserThemeCache } = useAppTheme()
  const queryClient = useQueryClient()
  const prevUserIdRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (data && userId) {
      void hydrateFromServer(data)
    }
  }, [data, hydrateFromServer, userId])

  React.useEffect(() => {
    if (prevUserIdRef.current && !userId && !isPending) {
      void clearUserThemeCache()
      queryClient.removeQueries({ queryKey: themeQueryKeys.all })
    }
    prevUserIdRef.current = userId
  }, [clearUserThemeCache, isPending, queryClient, userId])

  return null
}
