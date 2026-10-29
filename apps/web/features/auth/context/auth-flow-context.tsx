"use client"

import type { PhoneSignInInput } from "@krew/contracts-auth"
import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"

const STORAGE_KEY = "krew:auth:pending"
const STORAGE_EVENT = "krew:auth:pending:change"

export interface PendingOtpState {
  phone: PhoneSignInInput
  e164: string
}

export interface AuthFlowContextValue {
  pendingOtp: PendingOtpState | null
  isHydrated: boolean
  setPendingOtp: (pending: PendingOtpState) => void
  clearPendingOtp: () => void
}

const AuthFlowContext = createContext<AuthFlowContextValue | null>(null)

export function parseStoredPendingOtp(
  raw: string | null
): PendingOtpState | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (
      typeof parsed?.e164 === "string" &&
      typeof parsed?.phone?.phone === "string" &&
      typeof parsed?.phone?.country === "string"
    ) {
      return {
        phone: parsed.phone,
        e164: parsed.e164,
      }
    }
  } catch {}
  return null
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(STORAGE_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(STORAGE_EVENT, callback)
  }
}

function getSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function getServerSnapshot(): string | null {
  return null
}

function notifyStorageChange() {
  window.dispatchEvent(new Event(STORAGE_EVENT))
}

const emptySubscribe = () => () => {}
const getClientHydrated = () => true
const getServerHydrated = () => false

export function AuthFlowProvider({ children }: { children: ReactNode }) {
  const rawState = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated
  )

  const pendingOtp = useMemo(() => parseStoredPendingOtp(rawState), [rawState])

  const setPendingOtp = (pending: PendingOtpState) => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pending))
      notifyStorageChange()
    } catch {}
  }

  const clearPendingOtp = () => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY)
      notifyStorageChange()
    } catch {}
  }

  return (
    <AuthFlowContext.Provider
      value={{
        pendingOtp,
        isHydrated,
        setPendingOtp,
        clearPendingOtp,
      }}
    >
      {children}
    </AuthFlowContext.Provider>
  )
}

export function useAuthFlow(): AuthFlowContextValue {
  const context = useContext(AuthFlowContext)
  if (!context) {
    throw new Error("useAuthFlow must be used within an AuthFlowProvider")
  }
  return context
}
