import { createMobileEnv } from "@krew/env/mobile"
import Constants from "expo-constants"

// In dev, a `localhost` API URL points at the Mac running Metro, whose LAN IP
// changes with DHCP. Metro's host is that Mac, so reuse its current address.
function resolveApiUrl(url: string | undefined) {
  const metroHost = Constants.expoConfig?.hostUri?.split(":")[0]
  if (!__DEV__ || !url || !metroHost) return url
  return url.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/, `//${metroHost}`)
}

export const mobileEnv = createMobileEnv({
  EXPO_PUBLIC_API_URL: resolveApiUrl(process.env.EXPO_PUBLIC_API_URL),
  EXPO_PUBLIC_STORYBOOK: process.env.EXPO_PUBLIC_STORYBOOK,
})
