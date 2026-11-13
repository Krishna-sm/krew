import type { ConnectionStatus } from "@krew/ui-shared/state-illustration"
import * as React from "react"

import {
  getIsOnline,
  refreshNetworkState,
  subscribeNetworkState,
} from "../network-state"
import type { NetworkStatus } from "../types"

export function useNetworkStatus(): NetworkStatus {
  const isOnline = React.useSyncExternalStore(
    subscribeNetworkState,
    getIsOnline,
    getIsOnline
  )
  const [isReconnecting, setIsReconnecting] = React.useState<boolean>(false)

  const retry = React.useCallback(async () => {
    setIsReconnecting(true)
    try {
      await refreshNetworkState()
    } finally {
      setIsReconnecting(false)
    }
  }, [])

  const status: ConnectionStatus = isReconnecting
    ? "reconnecting"
    : isOnline
      ? "online"
      : "offline"

  return {
    status,
    isOnline,
    retry,
  }
}
