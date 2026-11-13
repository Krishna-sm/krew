import * as React from "react"

import type { LocationPermissionSheetProps } from "../components/location-permission-sheet"
import { locationPermission } from "../location-permission"
import {
  CLOSED_GATE,
  type GrantedAction,
  type LocationGateEvent,
  type LocationGateState,
  type LocationPermissionStatus,
  type MissingLocationStatus,
  nextLocationGate,
} from "../location-permission-status"
import { useLocationPermission } from "./use-location-permission"

export function useLocationGate() {
  const { status, setStatus, refresh } = useLocationPermission()
  const gate = React.useRef<LocationGateState>(CLOSED_GATE)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const inFlight = React.useRef(false)
  const [busy, setBusy] = React.useState(false)
  const [acting, setActing] = React.useState(false)

  const dispatch = React.useCallback((event: LocationGateEvent) => {
    const { state, run } = nextLocationGate(gate.current, event)
    gate.current = state
    setSheetOpen(state.sheet === "open")
    return run
  }, [])

  React.useEffect(() => {
    if (!status) return
    void dispatch({ type: "status", status })?.()
  }, [status, dispatch])

  const ensure = React.useCallback(
    async (onGranted: GrantedAction) => {
      if (inFlight.current) return
      inFlight.current = true
      setBusy(true)
      try {
        if ((await refresh()) === "granted") {
          await onGranted()
        } else {
          dispatch({ type: "missing", onGranted })
        }
      } finally {
        inFlight.current = false
        setBusy(false)
      }
    },
    [refresh, dispatch]
  )

  const settle = React.useCallback(
    async (next: LocationPermissionStatus) => {
      setStatus(next)
      await dispatch({ type: "status", status: next })?.()
    },
    [setStatus, dispatch]
  )

  const act = React.useCallback(
    async (missing: MissingLocationStatus) => {
      setActing(true)
      try {
        switch (missing) {
          case "undetermined":
          case "denied":
            await settle(await locationPermission.request())
            return
          case "services-off":
            await locationPermission.enableServices()
            await settle(await locationPermission.getStatus())
            return
          case "blocked":
            await locationPermission.openSettings()
            return
        }
      } finally {
        setActing(false)
      }
    },
    [settle]
  )

  const missing: MissingLocationStatus =
    status === null || status === "granted" ? "undetermined" : status

  const sheet: LocationPermissionSheetProps = {
    open: sheetOpen,
    status: missing,
    loading: acting,
    onAction: () => act(missing),
    onDismiss: () => dispatch({ type: "dismiss" }),
  }

  return { status, busy, ensure, act: () => act(missing), sheet }
}
