import NetInfo, { type NetInfoState } from "@react-native-community/netinfo"

import type { NetworkStateInfo } from "./types"

export function deriveIsOnline(
  state?: {
    isConnected?: boolean | null
    isInternetReachable?: boolean | null
  } | null
): boolean {
  if (!state) return true
  if (state.isConnected === false) {
    return false
  }
  return Boolean(state.isConnected)
}

let mockOnline: boolean | null = null
let currentIsOnline = true
let currentState: NetworkStateInfo = {
  isConnected: true,
  isInternetReachable: true,
}

const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

let isSubscribed = false
function ensureSubscription() {
  if (isSubscribed) return
  if (typeof NetInfo?.addEventListener !== "function") return
  isSubscribed = true
  NetInfo.addEventListener((state: NetInfoState) => {
    currentState = {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
    }
    currentIsOnline = deriveIsOnline(currentState)
    notify()
  })

  if (typeof NetInfo?.fetch === "function") {
    NetInfo.fetch()
      .then((state: NetInfoState) => {
        currentState = {
          isConnected: state.isConnected,
          isInternetReachable: state.isInternetReachable,
        }
        currentIsOnline = deriveIsOnline(currentState)
        notify()
      })
      .catch(() => {})
  }
}

export function getIsOnline(): boolean {
  if (mockOnline !== null) {
    return mockOnline
  }
  ensureSubscription()
  return currentIsOnline
}

export function getCurrentNetworkState(): NetworkStateInfo {
  ensureSubscription()
  return currentState
}

export async function refreshNetworkState(): Promise<NetworkStateInfo> {
  if (mockOnline !== null) {
    return {
      isConnected: mockOnline,
      isInternetReachable: mockOnline,
    }
  }

  ensureSubscription()
  if (typeof NetInfo?.fetch === "function") {
    const state = await NetInfo.fetch()
    currentState = {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
    }
    currentIsOnline = deriveIsOnline(currentState)
    notify()
  }

  return currentState
}

export function subscribeNetworkState(listener: () => void): () => void {
  ensureSubscription()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setMockIsOnline(value: boolean | null): void {
  mockOnline = value
  if (value !== null) {
    currentState = {
      isConnected: value,
      isInternetReachable: value,
    }
    currentIsOnline = value
  }
  notify()
}
