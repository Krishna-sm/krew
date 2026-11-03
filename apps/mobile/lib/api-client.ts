import {
  apiClient as createRpcClient,
  type ApiClient,
  type AppType,
} from "@krew/api/rpc"
import { mobileEnv } from "../env"
import { authClient } from "./auth-client"

export type { ApiClient, AppType }

export function createApiClient(
  baseUrl = mobileEnv.EXPO_PUBLIC_API_URL
): ApiClient {
  return createRpcClient(baseUrl, {
    headers: async () => {
      const cookie = await authClient.getCookie()
      const headers: Record<string, string> = {}
      if (cookie) {
        headers.Cookie = cookie
      }
      return headers
    },
  })
}

export const apiClient = createApiClient()
