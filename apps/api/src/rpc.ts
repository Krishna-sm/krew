import { type ClientRequestOptions, hc } from "hono/client"

import type { createApp } from "./app"

export type AppType = ReturnType<typeof createApp>
export type ApiClient = ReturnType<typeof hc<AppType>>

/** Re-exported so a client can read a route's contract without depending on hono. */
export type { InferRequestType, InferResponseType } from "hono/client"

export const apiClient = (
  baseUrl: string,
  options?: ClientRequestOptions
): ApiClient => hc<AppType>(baseUrl, options)
