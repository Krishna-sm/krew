import type { Logger } from "@krew/infra/o11y"
import type { MiddlewareHandler } from "hono"

import type { PublicEnv } from "../types"

/** One log line per request, written once the error handler has set the status. */
export const createRequestLogger =
  (logger: Logger): MiddlewareHandler<PublicEnv> =>
  async (c, next) => {
    const start = performance.now()
    await next()
    logger.info(
      {
        requestId: c.var.requestId,
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs: Math.round(performance.now() - start),
        ...(c.var.actor && { userId: c.var.actor.userId }),
      },
      "request completed"
    )
  }
