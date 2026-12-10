import {
  apiClient as createRpcClient,
  type ApiClient,
  type AppType,
} from "@krew/api/rpc"
import {
  apiResponse,
  createFetchWithTimeout,
  extractErrorFromResponse,
  isAbortError,
  rpcInitOptions,
  type ApiRequestOptions,
} from "@krew/infra/api-error"

import { mobileEnv } from "../env"
import { authClient } from "./auth-client"

export type { ApiClient, ApiRequestOptions, AppType }
export { apiResponse, extractErrorFromResponse, isAbortError, rpcInitOptions }

export interface CreateApiClientOptions {
  timeoutMs?: number
  fetch?: typeof fetch
}

export function createApiClient(
  baseUrl = mobileEnv.EXPO_PUBLIC_API_URL,
  options?: CreateApiClientOptions
): ApiClient {
  return createRpcClient(baseUrl, {
    fetch: createFetchWithTimeout({
      fetch: options?.fetch,
      timeoutMs: options?.timeoutMs,
    }),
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
