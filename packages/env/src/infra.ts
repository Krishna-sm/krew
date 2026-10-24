import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const infraEnvSchema = {
  OTEL_SERVICE_NAME: z.string().default("krew"),
  OTEL_SERVICE_VERSION: z.string().default("0.0.1"),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.url().default("http://localhost:4318"),
  OTEL_SAMPLING_RATE: z.coerce.number().default(1),
  LOG_LEVEL: z
    .enum(["trace", "debug", "info", "warn", "error", "fatal"])
    .default("info"),
}

export const createInfraEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env
) =>
  createEnv({
    server: infraEnvSchema,
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export const infraEnv = createInfraEnv()
