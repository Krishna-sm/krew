import { httpInstrumentationMiddleware } from "@hono/otel"
import type { Auth } from "@krew/feature-auth/server"
import type { Logger } from "@krew/infra/o11y"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { requestId } from "hono/request-id"
import { createDepartmentRoutes } from "./controllers/department"
import { healthRoute } from "./controllers/health"
import { createMeRoutes } from "./controllers/me"
import { createAuthMiddleware } from "./middleware/auth"
import { createErrorHandler } from "./middleware/error-handler"
import { createRequestLogger } from "./middleware/request-logger"
import type { Services } from "./services"
import type { PublicEnv, UserEnv } from "./types"

/**
 * krew API.
 *
 * Public routes:
 * - `/health`: probe path at the root
 * - `/api/auth/*`: better-auth clients and cookie flows default here
 *
 * Signed-in routes under `/api`, behind a session:
 * - `/me`: the signed-in user's profile
 * - `/departments`: department management
 */
export const createApp = (options: {
  corsOrigins: string[]
  serviceVersion: string
  auth: Auth
  services: Services
  logger: Logger
}) => {
  const api = new Hono<UserEnv>()
    .use(createAuthMiddleware(options.auth))
    .route("/me", createMeRoutes(options.services))
    .route("/departments", createDepartmentRoutes(options.services))

  return new Hono<PublicEnv>()
    .use(
      httpInstrumentationMiddleware({
        serviceName: "krew-api",
        serviceVersion: options.serviceVersion,
      })
    )
    .use("*", cors({ origin: options.corsOrigins, credentials: true }))
    .use(requestId())
    .use(createRequestLogger(options.logger))
    .route("/", healthRoute)
    .on(["GET", "POST"], "/api/auth/*", (c) => options.auth.handler(c.req.raw))
    .route("/api", api)
    .onError(createErrorHandler(options.logger))
}

export type AppType = ReturnType<typeof createApp>
