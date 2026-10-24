import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const webEnvSchema = {
  server: {
    API_INTERNAL_URL: z.url().default("http://localhost:3001"),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
    NEXT_PUBLIC_API_URL: z.url().default("http://localhost:3001"),
  },
}

export type WebRuntimeEnv = Record<
  "API_INTERNAL_URL" | "NEXT_PUBLIC_APP_URL" | "NEXT_PUBLIC_API_URL",
  string | number | boolean | undefined
>

export const createWebEnv = (
  runtimeEnv: WebRuntimeEnv = {
    API_INTERNAL_URL: process.env.API_INTERNAL_URL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  }
) =>
  createEnv({
    server: webEnvSchema.server,
    client: webEnvSchema.client,
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export const webEnv = createWebEnv()
