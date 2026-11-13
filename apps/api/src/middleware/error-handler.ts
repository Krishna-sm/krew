import {
  DomainError,
  mapDomainErrorToHttp,
  ValidationError,
} from "@krew/infra/errors"
import type { Logger } from "@krew/infra/o11y"
import type { ErrorHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"

import type { PublicEnv } from "../types"

const isBodyParseFailure = (err: Error) =>
  err instanceof HTTPException && err.status === 400 && !err.res

/** App-wide error handler: domain errors map to their status, the rest to 500. */
export const createErrorHandler =
  (logger: Logger): ErrorHandler<PublicEnv> =>
  (thrown, c) => {
    const request = {
      requestId: c.var.requestId,
      method: c.req.method,
      path: c.req.path,
    }

    const err = isBodyParseFailure(thrown)
      ? new ValidationError("INVALID_INPUT", thrown.message)
      : thrown

    if (err instanceof HTTPException) return err.getResponse()

    if (err instanceof DomainError) {
      const { status, ...body } = mapDomainErrorToHttp(err)
      if (status >= 500) {
        logger.error({ ...request, err, status }, "request failed")
      } else {
        logger.warn({ ...request, code: body.code, status }, "request failed")
      }
      return c.json(body, status as ContentfulStatusCode)
    }

    logger.error({ ...request, err, status: 500 }, "request failed")
    return c.json(
      { code: "INTERNAL_ERROR", message: "Internal server error" },
      500
    )
  }
