import { httpInstrumentationMiddleware } from "@hono/otel"
import type { Auth } from "@krew/feature-auth/server"
import type { Logger } from "@krew/infra/o11y"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { requestId } from "hono/request-id"

import { createAppReleaseRoutes } from "./controllers/app-release"
import { createDepartmentRoutes } from "./controllers/department"
import { createDesignationRoutes } from "./controllers/designation"
import { createEmployeeRoutes } from "./controllers/employee"
import { healthRoute } from "./controllers/health"
import { createHolidayRoutes } from "./controllers/holiday"
import { createHolidayCalendarRoutes } from "./controllers/holiday-calendar"
import { createMeRoutes } from "./controllers/me"
import { createRoleRoutes } from "./controllers/roles"
import { createShiftRoutes } from "./controllers/shift"
import { createWorkCalendarPolicyRoutes } from "./controllers/work-calendar-policy"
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
 * - `/designations`: designation management
 * - `/employees`: employee management
 * - `/shifts`: employee shifts, weekly schedules, and calendar overrides
 * - `/roles`: roles and their policies
 * - `/app-releases`: the newest mobile build testers can install
 */
export const createApp = (options: {
  corsOrigins: string[]
  serviceVersion: string
  auth: Auth
  services: Services
  logger: Logger
}) => {
  const api = new Hono<UserEnv>()
    .use(createAuthMiddleware(options.auth, options.services.policy))
    .route("/me", createMeRoutes(options.services))
    .route("/departments", createDepartmentRoutes(options.services))
    .route("/designations", createDesignationRoutes(options.services))
    .route("/employees", createEmployeeRoutes(options.services))
    .route("/shifts", createShiftRoutes(options.services))
    .route("/holidays", createHolidayRoutes(options.services))
    .route("/holiday-calendars", createHolidayCalendarRoutes(options.services))
    .route(
      "/work-calendar-policy",
      createWorkCalendarPolicyRoutes(options.services)
    )
    .route("/roles", createRoleRoutes(options.services))
    .route("/app-releases", createAppReleaseRoutes(options.services))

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
