import { getLogger, initO11y } from "@krew/infra"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { healthRoute } from "./health"

initO11y({
  serviceName: process.env.OTEL_SERVICE_NAME ?? "krew-api",
})

const logger = getLogger("krew-api")
logger.info("Starting Krew API server...")

const app = new Hono()

app.use(
  "*",
  cors({
    origin: (origin) => origin ?? "*",
    credentials: true,
  })
)

app.route("/", healthRoute)

const port = Number(process.env.PORT ?? 3001)

export default {
  port,
  fetch: app.fetch,
}

export type AppType = typeof app
