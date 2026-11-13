import * as React from "react"
import { AppState } from "react-native"

import { locationPermission } from "../location-permission"
import type { LocationPermissionStatus } from "../location-permission-status"

export function useLocationPermission() {
  const [status, setStatus] = React.useState<LocationPermissionStatus | null>(
    null
  )

  const refresh = React.useCallback(async () => {
    const next = await locationPermission.getStatus()
    setStatus(next)
    return next
  }, [])

  React.useEffect(() => {
    let active = true
    locationPermission.getStatus().then((next) => {
      if (active) setStatus(next)
    })
    const subscription = AppState.addEventListener("change", (appState) => {
      if (appState === "active") void refresh()
    })
    return () => {
      active = false
      subscription.remove()
    }
  }, [refresh])

  return { status, setStatus, refresh }
}
