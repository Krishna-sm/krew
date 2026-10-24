import { httpInstrumentationMiddleware } from "@hono/otel"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { healthRoute } from "./health"

export const createApp = (options: {
  corsOrigins: string[]
  serviceVersion: string
}) =>
  new Hono()
    .use(
      httpInstrumentationMiddleware({
        serviceName: "krew-api",
        serviceVersion: options.serviceVersion,
      })
    )
    .use("*", cors({ origin: options.corsOrigins, credentials: true }))
    .route("/", healthRoute)

export type AppType = ReturnType<typeof createApp>
