import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const apiEnvSchema = {
  PORT: z.coerce.number().default(3001),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.url(),
  WEB_APP_URL: z.url(),
  CORS_ORIGINS: z.string().optional(),
}

export const createApiEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env
) =>
  createEnv({
    server: apiEnvSchema,
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export const apiEnv = new Proxy({} as ReturnType<typeof createApiEnv>, {
  get(_target, prop: string | symbol) {
    return createApiEnv(process.env)[
      prop as keyof ReturnType<typeof createApiEnv>
    ]
  },
})
