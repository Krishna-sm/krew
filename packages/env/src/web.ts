import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

type WebRuntimeEnv = Record<
  | "API_INTERNAL_URL"
  | "NEXT_PUBLIC_APP_URL"
  | "NEXT_PUBLIC_API_URL"
  | "NEXT_PUBLIC_IMAGE_HOST",
  string | undefined
>

export const createWebEnv = (runtimeEnv: WebRuntimeEnv) =>
  createEnv({
    server: {
      API_INTERNAL_URL: z.url(),
    },
    client: {
      NEXT_PUBLIC_APP_URL: z.url(),
      NEXT_PUBLIC_API_URL: z.url(),
      NEXT_PUBLIC_IMAGE_HOST: z.hostname().optional(),
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })
