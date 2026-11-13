import { NoInternetAlert } from "@krew/ui-native/components/no-internet-alert"
import * as React from "react"

import { useNetworkStatus } from "../hooks/use-network-status"
import { closeNetworkAlert, useNetworkAlert } from "../network-alert-store"
import { getIsOnline } from "../network-state"

const ONLINE_CLOSE_DELAY_MS = 1000

export function NetworkAlertHost() {
  const { open, onRetry: actionRetry } = useNetworkAlert()
  const { status, retry: refreshStatus } = useNetworkStatus()
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (open && status === "online") {
      closeTimerRef.current = setTimeout(() => {
        closeNetworkAlert()
        void actionRetry?.()
      }, ONLINE_CLOSE_DELAY_MS)

      return () => {
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current)
          closeTimerRef.current = null
        }
      }
    }
  }, [open, status, actionRetry])

  const handleRetry = React.useCallback(async () => {
    await refreshStatus()
    if (getIsOnline() && actionRetry) {
      await actionRetry()
    }
  }, [refreshStatus, actionRetry])

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    if (!nextOpen) {
      closeNetworkAlert()
    }
  }, [])

  return (
    <NoInternetAlert
      testID="no-internet-alert"
      open={open}
      onOpenChange={handleOpenChange}
      status={status}
      onRetry={handleRetry}
    />
  )
}
