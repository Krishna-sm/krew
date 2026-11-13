import {
  apiClient as createRpcClient,
  type ApiClient,
  type AppType,
} from "@krew/api/rpc"

import { webEnv } from "../env"

export type { ApiClient, AppType }

export function createApiClient(
  baseUrl = webEnv.NEXT_PUBLIC_APP_URL
): ApiClient {
  return createRpcClient(baseUrl, {
    init: {
      credentials: "include",
    },
  })
}

export const apiClient = createApiClient()
