import {
  apiClient as createRpcClient,
  type ApiClient,
  type AppType,
} from "@krew/api/rpc"
import { createFetchWithTimeout } from "@krew/infra/api-error"

import { webEnv } from "../env"

export type { ApiClient, AppType }

export interface CreateApiClientOptions {
  timeoutMs?: number
  fetch?: typeof fetch
}

export function createApiClient(
  baseUrl = webEnv.NEXT_PUBLIC_APP_URL,
  options?: CreateApiClientOptions
): ApiClient {
  return createRpcClient(baseUrl, {
    fetch: createFetchWithTimeout({
      fetch: options?.fetch,
      timeoutMs: options?.timeoutMs,
    }),
    init: {
      credentials: "include",
    },
  })
}

export const apiClient = createApiClient()
