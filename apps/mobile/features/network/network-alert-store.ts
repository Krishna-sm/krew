import * as React from "react"

import { isNetworkError } from "./utils/is-network-error"

export interface NetworkAlertOptions {
  onRetry?: () => void | Promise<void>
}

export interface NetworkAlertState {
  open: boolean
  onRetry?: () => void | Promise<void>
}

let isOpen = false
let storedOnRetry: (() => void | Promise<void>) | undefined = undefined
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function openNetworkAlert(options?: NetworkAlertOptions): void {
  if (options?.onRetry) {
    storedOnRetry = options.onRetry
  }
  if (!isOpen) {
    isOpen = true
    notify()
  }
}

export function closeNetworkAlert(): void {
  if (isOpen) {
    isOpen = false
    storedOnRetry = undefined
    notify()
  }
}

let currentState: NetworkAlertState = {
  open: false,
  onRetry: undefined,
}

export function getNetworkAlertState(): NetworkAlertState {
  if (currentState.open !== isOpen || currentState.onRetry !== storedOnRetry) {
    currentState = {
      open: isOpen,
      onRetry: storedOnRetry,
    }
  }
  return currentState
}

export function reportNetworkError(
  error: unknown,
  onRetry?: () => void | Promise<void>
): boolean {
  if (isNetworkError(error)) {
    openNetworkAlert({ onRetry })
    return true
  }
  return false
}

export function subscribeNetworkAlert(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)
  return () => {
    listeners.delete(onStoreChange)
  }
}

export function useNetworkAlert(): NetworkAlertState {
  return React.useSyncExternalStore(
    subscribeNetworkAlert,
    getNetworkAlertState,
    getNetworkAlertState
  )
}
