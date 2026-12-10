import type { AppPlatform, AppRelease } from "@krew/contracts-app-release"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { nativeBuildVersion } from "expo-application"
import * as React from "react"
import { AppState } from "react-native"

import { StorageKey, storage } from "@/hooks/use-storage"

import { appReleaseApi } from "../api/app-release-api"
import { availableUpdate } from "../lib/available-update"

export const appReleaseKeys = {
  latest: (platform: AppPlatform) =>
    ["app-releases", "latest", platform] as const,
}

const STALE_TIME_MS = 5 * 60_000

type Dismissed = { loaded: false } | { loaded: true; build: number | null }

export function useAppUpdate(platform: AppPlatform, enabled: boolean) {
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: appReleaseKeys.latest(platform),
    queryFn: ({ signal }) => appReleaseApi.latestRelease(platform, { signal }),
    enabled,
    staleTime: STALE_TIME_MS,
    retry: false,
  })
  const [dismissed, setDismissed] = React.useState<Dismissed>({
    loaded: false,
  })

  React.useEffect(() => {
    void storage
      .get(StorageKey.DISMISSED_UPDATE_BUILD)
      .then((build) => setDismissed({ loaded: true, build }))
  }, [])

  React.useEffect(() => {
    if (!enabled) return
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void queryClient.refetchQueries({
          queryKey: appReleaseKeys.latest(platform),
          stale: true,
        })
      }
    })
    return () => subscription.remove()
  }, [enabled, platform, queryClient])

  const update: AppRelease | null = dismissed.loaded
    ? availableUpdate(
        data?.release ?? null,
        nativeBuildVersion,
        dismissed.build
      )
    : null

  const dismiss = () => {
    if (!update) return
    setDismissed({ loaded: true, build: update.buildNumber })
    void storage.set(StorageKey.DISMISSED_UPDATE_BUILD, update.buildNumber)
  }

  return { update, dismiss }
}
