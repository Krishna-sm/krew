import { zValidator } from "@hono/zod-validator"
import { ValidationError } from "@krew/infra/errors"
import type { ValidationTargets } from "hono"
import type { ZodType } from "zod"

const jsonContentType = /^application\/([a-z-.]+\+)?json(;|$)/i

export const validate = <
  Target extends keyof ValidationTargets,
  Schema extends ZodType,
>(
  target: Target,
  schema: Schema
) =>
  zValidator(target, schema, (result, c) => {
    if (
      target === "json" &&
      !jsonContentType.test(c.req.header("content-type") ?? "")
    ) {
      throw new ValidationError(
        "INVALID_INPUT",
        "Expected an application/json body",
        { target }
      )
    }
    if (!result.success) {
      throw new ValidationError("INVALID_INPUT", `Invalid ${target}`, {
        target,
        issues: result.error.issues,
      })
    }
  })
