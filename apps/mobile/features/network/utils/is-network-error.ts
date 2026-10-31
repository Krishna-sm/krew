import { getIsOnline } from "../network-state"

export function isFetchTypeError(error: unknown): boolean {
  if (!error) return false
  if (error instanceof TypeError) return true
  if (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: string }).name === "TypeError"
  ) {
    return true
  }
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    return (
      msg.includes("network request failed") ||
      msg.includes("failed to fetch") ||
      msg.includes("network error") ||
      msg.includes("the internet connection appears to be offline")
    )
  }
  return false
}

export function isNetworkError(
  error: unknown,
  isOnline: boolean = getIsOnline()
): boolean {
  if (!isOnline) return true
  return isFetchTypeError(error)
}
