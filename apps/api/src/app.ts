import { httpInstrumentationMiddleware } from "@hono/otel"
import type { Auth } from "@krew/feature-auth/server"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { healthRoute } from "./health"

export const createApp = (options: {
  corsOrigins: string[]
  serviceVersion: string
  auth: Auth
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
    .on(["GET", "POST"], "/api/auth/*", (c) => options.auth.handler(c.req.raw))

export type AppType = ReturnType<typeof createApp>
