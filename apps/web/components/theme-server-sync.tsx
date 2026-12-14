"use client"

import { useQueryClient } from "@tanstack/react-query"
import * as React from "react"

import {
  themeQueryKeys,
  useMeThemeQuery,
} from "@/features/settings/api/theme-api"
import { useTheme } from "@/lib/theme"
import { useAuthSession } from "@/lib/use-auth"

export function ThemeServerSync() {
  const { user, isPending } = useAuthSession()
  const userId = user?.id ?? null
  const { data } = useMeThemeQuery(userId)
  const { hydrateFromServer, clearUserThemeCache } = useTheme()
  const queryClient = useQueryClient()
  const prevUserIdRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (data && userId) {
      hydrateFromServer(data)
    }
  }, [data, hydrateFromServer, userId])

  React.useEffect(() => {
    if (prevUserIdRef.current && !userId && !isPending) {
      clearUserThemeCache()
      queryClient.removeQueries({ queryKey: themeQueryKeys.all })
    }
    prevUserIdRef.current = userId
  }, [clearUserThemeCache, isPending, queryClient, userId])

  return null
}
