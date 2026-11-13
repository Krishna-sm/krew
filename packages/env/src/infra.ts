import { isAbsolute } from "node:path"

import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const createInfraEnv = (
  runtimeEnv: Record<string, string | undefined>
) =>
  createEnv({
    server: {
      OTEL_SERVICE_VERSION: z.string().min(1),
      OTEL_EXPORTER_OTLP_ENDPOINT: z.url().optional(),
      OTEL_SAMPLING_RATE: z.coerce.number().min(0).max(1),
      LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]),
      LOG_DIR: z
        .string()
        .refine(isAbsolute, "LOG_DIR must be an absolute path")
        .optional(),
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })
