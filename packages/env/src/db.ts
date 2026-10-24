import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const dbEnvSchema = {
  DATABASE_URL: z.url(),
}

export const createDbEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env
) =>
  createEnv({
    server: dbEnvSchema,
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export const dbEnv = new Proxy({} as ReturnType<typeof createDbEnv>, {
  get(_target, prop: string | symbol) {
    return createDbEnv(process.env)[
      prop as keyof ReturnType<typeof createDbEnv>
    ]
  },
})
