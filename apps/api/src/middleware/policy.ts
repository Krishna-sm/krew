import type { Action, Resource } from "@krew/contracts-access-control"
import { can } from "@krew/feature-access-control/server"
import { AuthorizationError } from "@krew/infra/errors"
import type { MiddlewareHandler } from "hono"

import type { UserEnv } from "../types"

export const withPolicy =
  <R extends Resource>(
    resource: R,
    action: Action<R>
  ): MiddlewareHandler<UserEnv> =>
  async (c, next) => {
    if (!can(c.var.actor, resource, action)) {
      throw new AuthorizationError(
        "FORBIDDEN",
        `Missing permission: ${resource}.${action}`
      )
    }
    await next()
  }
