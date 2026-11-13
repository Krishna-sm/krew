import { createDb, serverlessPool } from "@krew/db"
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
const db = createDb(createDbEnv(process.env).DATABASE_URL, serverlessPool)

const o11y = startO11y({
  serviceName: "krew-api",
  serviceVersion: infraEnv.OTEL_SERVICE_VERSION,
  otlpEndpoint: infraEnv.OTEL_EXPORTER_OTLP_ENDPOINT,
  samplingRate: infraEnv.OTEL_SAMPLING_RATE,
  logLevel: infraEnv.LOG_LEVEL,
})
o11y.logger.info(
  { serviceVersion: infraEnv.OTEL_SERVICE_VERSION },
  "krew-api cold start"
)

export default createApp({
  corsOrigins: apiEnv.CORS_ORIGINS,
  serviceVersion: infraEnv.OTEL_SERVICE_VERSION,
  auth: createApiAuth(db, apiEnv),
  services: createServices({
    db,
    releaseProvider: createReleaseProvider(apiEnv),
  }),
  logger: o11y.logger,
})
