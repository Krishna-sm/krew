import type { AppType } from "@krew/api"
import { hc } from "hono/client"
import { webEnv } from "../env"

export function createApiClient(baseUrl = webEnv.NEXT_PUBLIC_API_URL) {
  return hc<AppType>(baseUrl, {
    init: {
      credentials: "include",
    },
  })
}

export const apiClient = createApiClient()
export type ApiClient = typeof apiClient
