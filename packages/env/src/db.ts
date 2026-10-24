import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const createDbEnv = (runtimeEnv: Record<string, string | undefined>) =>
  createEnv({
    server: {
      DATABASE_URL: z.url(),
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })
