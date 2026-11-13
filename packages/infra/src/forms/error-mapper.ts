import type { z } from "zod"

import type { ExhaustiveMessages } from "./types"

type CheckDef = {
  readonly check?: string
  readonly minimum?: number
  readonly maximum?: number
  readonly format?: string
}

type CheckWrapper = {
  readonly _zod?: {
    readonly def?: CheckDef
  }
} & CheckDef

type SchemaDef = {
  readonly type?: string
  readonly format?: string
  readonly innerType?: z.core.$ZodType
  readonly schema?: z.core.$ZodType
  readonly in?: z.core.$ZodType
  readonly checks?: readonly (CheckDef | CheckWrapper)[]
}

export function unwrapSchema(schema: z.core.$ZodType): z.core.$ZodType {
  let current: z.core.$ZodType = schema
  while (
    current &&
    "_zod" in current &&
    current._zod &&
    typeof current._zod === "object"
  ) {
    const def = current._zod.def as SchemaDef | undefined
    if (def && def.innerType) {
      current = def.innerType
    } else if (def && def.schema) {
      current = def.schema
    } else if (def && def.in) {
      current = def.in
    } else {
      break
    }
  }
  return current
}

export function validateMessagesAgainstSchemaAST<
  TShape extends z.core.$ZodLooseShape = z.core.$ZodLooseShape,
>(schema: z.core.$ZodType, messages: ExhaustiveMessages<TShape>): void {
  const unwrapped = unwrapSchema(schema)
  const shape =
    "shape" in unwrapped &&
    unwrapped.shape &&
    typeof unwrapped.shape === "object"
      ? (unwrapped.shape as Record<string, z.core.$ZodType>)
      : undefined

  if (!shape) {
    return
  }

  for (const fieldName of Object.keys(shape)) {
    const fieldSchema = shape[fieldName]
    if (!fieldSchema) continue

    const fieldMessages = (messages as Record<string, unknown>)[fieldName] as
      | Record<string, string>
      | undefined

    if (!fieldMessages || typeof fieldMessages !== "object") {
      throw new Error(
        `[createZodResolver] Missing exhaustive message configuration for field: "${fieldName}"`
      )
    }

    const unwrappedField = unwrapSchema(fieldSchema)
    const def = (unwrappedField._zod?.def || {}) as SchemaDef

    if (Array.isArray(def.checks)) {
      for (const rawCheck of def.checks) {
        const check = (rawCheck._zod?.def || rawCheck) as CheckDef
        if (
          check.check === "min_length" ||
          check.check === "min_size" ||
          check.check === "greater_than"
        ) {
          const isOptional =
            fieldSchema._zod?.def?.type === "optional" ||
            fieldSchema._zod?.def?.type === "nullable"
          if (
            !isOptional &&
            check.minimum === 1 &&
            !("required" in fieldMessages)
          ) {
            throw new Error(
              `[createZodResolver] Field "${fieldName}" has min(1) check but missing required message key "required".`
            )
          }
        }
        if (
          check.check === "max_length" ||
          check.check === "max_size" ||
          check.check === "less_than"
        ) {
          if (!("tooLong" in fieldMessages) && !("tooBig" in fieldMessages)) {
            throw new Error(
              `[createZodResolver] Field "${fieldName}" has max(${check.maximum}) check but missing message key "tooLong" or "tooBig".`
            )
          }
        }
      }
    }

    if (def.format === "datetime" || def.type === "datetime") {
      if (!("invalid" in fieldMessages)) {
        throw new Error(
          `[createZodResolver] Field "${fieldName}" is a datetime format but missing message key "invalid".`
        )
      }
    }
  }
}

export function createErrorMapper<
  TShape extends z.core.$ZodLooseShape = z.core.$ZodLooseShape,
>(
  _schema: z.core.$ZodType,
  messages: ExhaustiveMessages<TShape>
): (issue: z.core.$ZodRawIssue) => { readonly message: string } | undefined {
  return (
    issue: z.core.$ZodRawIssue
  ): { readonly message: string } | undefined => {
    if (!issue.path || issue.path.length === 0) {
      return undefined
    }

    const fieldKey = String(issue.path[0])
    const fieldMessages = (messages as Record<string, unknown>)[fieldKey] as
      | Record<string, string>
      | undefined

    if (!fieldMessages) {
      throw new Error(
        `[createZodResolver] Unmapped error on field "${fieldKey}": no message configuration found.`
      )
    }

    let messageString: string | undefined

    if (issue.code === "too_small") {
      if (issue.origin === "string" && issue.minimum === 1) {
        messageString = fieldMessages.required ?? fieldMessages.tooShort
      } else if (issue.origin === "string") {
        messageString = fieldMessages.tooShort ?? fieldMessages.required
      } else if (
        issue.origin === "number" ||
        issue.origin === "int" ||
        issue.origin === "bigint"
      ) {
        messageString = fieldMessages.tooSmall ?? fieldMessages.required
      }
    } else if (issue.code === "too_big") {
      if (issue.origin === "string") {
        messageString = fieldMessages.tooLong
      } else if (
        issue.origin === "number" ||
        issue.origin === "int" ||
        issue.origin === "bigint"
      ) {
        messageString = fieldMessages.tooBig
      }
    } else if (issue.code === "invalid_format") {
      messageString = fieldMessages.invalid
    } else if (issue.code === "invalid_type") {
      if (
        issue.input === undefined ||
        issue.input === null ||
        issue.input === ""
      ) {
        messageString = fieldMessages.required ?? fieldMessages.invalid
      } else {
        messageString = fieldMessages.invalid
      }
    } else if (issue.code === "invalid_value") {
      messageString = fieldMessages.invalid
    } else {
      messageString = fieldMessages.invalid
    }

    if (!messageString) {
      throw new Error(
        `[createZodResolver] Unmapped issue code "${issue.code}" on field "${fieldKey}".`
      )
    }

    return { message: messageString }
  }
}
