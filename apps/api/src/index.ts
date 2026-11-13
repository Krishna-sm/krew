import { createDb } from "@krew/db"
import { createApiEnv } from "@krew/env/api"
import { createDbEnv } from "@krew/env/db"
import { createInfraEnv } from "@krew/env/infra"
import { startO11y } from "@krew/infra"

import { createApp } from "./app"
import { createApiAuth } from "./auth"
import { createReleaseProvider } from "./release-provider"
import { createServices } from "./services"

const apiEnv = createApiEnv(process.env)
const infraEnv = createInfraEnv(process.env)
const db = createDb(createDbEnv(process.env).DATABASE_URL)

const o11y = startO11y({
  serviceName: "krew-api",
  serviceVersion: infraEnv.OTEL_SERVICE_VERSION,
  otlpEndpoint: infraEnv.OTEL_EXPORTER_OTLP_ENDPOINT,
  samplingRate: infraEnv.OTEL_SAMPLING_RATE,
  logLevel: infraEnv.LOG_LEVEL,
  logDir: infraEnv.LOG_DIR,
})

const server = Bun.serve({
  hostname: "0.0.0.0",
  port: apiEnv.PORT,
  fetch: createApp({
    corsOrigins: apiEnv.CORS_ORIGINS,
    serviceVersion: infraEnv.OTEL_SERVICE_VERSION,
    auth: createApiAuth(db, apiEnv),
    services: createServices({
      db,
      releaseProvider: createReleaseProvider(apiEnv),
    }),
    logger: o11y.logger,
  }).fetch,
})
o11y.logger.info({ port: server.port }, "krew-api listening")

const stop = async (signal: NodeJS.Signals) => {
  o11y.logger.info({ signal }, "krew-api stopping")
  await server.stop()
  await db.$client.end()
  await o11y
    .shutdown()
    .catch((err: unknown) =>
      o11y.logger.error({ err }, "krew-api telemetry flush failed on shutdown")
    )
  process.exit(0)
}
process.once("SIGTERM", stop)
process.once("SIGINT", stop)
