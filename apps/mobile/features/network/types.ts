import type { ConnectionStatus } from "@krew/ui-shared/state-illustration"

export interface NetworkStateInfo {
  isConnected: boolean | null
  isInternetReachable: boolean | null
}

export interface NetworkStatus {
  status: ConnectionStatus
  isOnline: boolean
  retry: () => Promise<void>
}
