import {
  apiClient as createRpcClient,
  type ApiClient,
  type AppType,
} from "@krew/api/rpc"
import { ApiError } from "@krew/infra/api-error"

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

export async function apiResponse<T>(
  resPromise: Promise<{
    ok: boolean
    status?: number
    json: () => Promise<unknown>
  }>,
  action?: string
): Promise<T> {
  const res = await resPromise
  if (!res.ok) {
    const body: unknown = await res.json().catch(() => ({}))
    const parsed = typeof body === "object" && body !== null ? body : {}
    const code =
      "code" in parsed && typeof parsed.code === "string"
        ? parsed.code
        : undefined
    const message =
      "message" in parsed && typeof parsed.message === "string"
        ? parsed.message
        : "error" in parsed && typeof parsed.error === "string"
          ? parsed.error
          : `Failed to ${action ?? "perform request"}`
    throw new ApiError(message, { code, status: res.status })
  }
  if (res.status === 204) {
    return null as unknown as T
  }
  return (await res.json()) as T
}
