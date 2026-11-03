import type { FieldValues, Path, UseFormSetError } from "react-hook-form"

export type ApiErrorKind =
  | "network"
  | "aborted"
  | "refused"
  | "not_found"
  | "invalid"
  | "conflict"
  | "server"

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number
  readonly code?: string
  readonly fieldErrors?: Record<string, string[]>
  readonly action: string
  readonly userMessage: string
  readonly details?: unknown
  readonly customMessage?: string

  constructor(
    params:
      | string
      | {
          kind?: ApiErrorKind
          status?: number
          code?: string
          message: string
          userMessage?: string
          fieldErrors?: Record<string, string[]>
          action?: string
          details?: unknown
          customMessage?: string
          cause?: unknown
        },
    options?: {
      code?: string
      status?: number
      fieldErrors?: Record<string, string[]>
      customMessage?: string
      action?: string
      kind?: ApiErrorKind
      cause?: unknown
    }
  ) {
    if (typeof params === "string") {
      super(params, { cause: options?.cause })
      const status = options?.status ?? 500
      this.kind = options?.kind ?? kindFor(status, options?.code)
      this.status = status
      this.code = options?.code
      this.fieldErrors = options?.fieldErrors
      this.action = options?.action ?? "complete this action"
      this.userMessage = options?.customMessage ?? params
      this.customMessage = options?.customMessage
      this.name = this.kind === "aborted" ? "AbortError" : "ApiError"
    } else {
      super(params.message, { cause: params.cause })
      this.status = params.status ?? 500
      this.kind = params.kind ?? kindFor(this.status, params.code)
      this.name = this.kind === "aborted" ? "AbortError" : "ApiError"
      this.code = params.code
      this.fieldErrors = params.fieldErrors
      this.action = params.action ?? "complete this action"
      this.userMessage = params.userMessage ?? params.message
      this.details = params.details
      this.customMessage = params.customMessage
    }
  }
}

/** Sanitizes an action string by trimming whitespace and stripping leading "Failed to " prefixes. */
export function cleanAction(action?: string): string {
  if (!action) return "complete this action"
  const trimmed = action.trim()
  if (!trimmed) return "complete this action"
  if (/^failed to\s+/i.test(trimmed)) {
    return trimmed.replace(/^failed to\s+/i, "")
  }
  return trimmed
}

/** Creates an ApiError representing a network or connectivity failure. */
export function networkError(action?: string, cause?: unknown): ApiError {
  const clean = cleanAction(action)
  const message = `Couldn't ${clean}. Check your connection and try again.`
  return new ApiError({
    kind: "network",
    status: 0,
    code: "NETWORK_ERROR",
    message,
    userMessage: message,
    action: clean,
    cause,
  })
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError"
}

function isNetworkError(err: unknown): boolean {
  return (
    err instanceof TypeError &&
    /failed to fetch|networkerror|network error|load failed|fetch failed/i.test(
      err.message
    )
  )
}

interface RawFieldDetail {
  path?: unknown
  field?: unknown
  message: string
}

function isRawFieldDetail(item: unknown): item is RawFieldDetail {
  return (
    typeof item === "object" &&
    item !== null &&
    "message" in item &&
    typeof item.message === "string"
  )
}

function fieldPathOf(item: RawFieldDetail): string {
  if (typeof item.path === "string" && item.path) return item.path
  if (typeof item.field === "string" && item.field) return item.field
  return "root"
}

interface RawErrorPayload {
  status?: number
  code?: string
  message?: string
  details?: unknown
  errors?: unknown
}

function parseRawPayload(err: unknown): RawErrorPayload {
  if (!err || typeof err !== "object") return {}
  const payload: RawErrorPayload = {}
  if ("status" in err && typeof err.status === "number") {
    payload.status = err.status
  }
  if ("code" in err && typeof err.code === "string") {
    payload.code = err.code
  }
  if ("message" in err && typeof err.message === "string") {
    payload.message = err.message
  }
  if ("details" in err) {
    payload.details = err.details
  }
  if ("errors" in err) {
    payload.errors = err.errors
  }
  return payload
}

export function kindFor(
  status: number,
  code: string | undefined
): ApiErrorKind {
  if (status === 401 || status === 403) return "refused"
  if (code === "UNAUTHORIZED" || code === "FORBIDDEN") return "refused"
  if (status === 404 || code === "NOT_FOUND") return "not_found"
  if (status === 409 || code === "CONFLICT") return "conflict"
  if (status === 400 || status === 422 || code === "VALIDATION_ERROR") {
    return "invalid"
  }
  return "server"
}

function defaultMessageFor(kind: ApiErrorKind, action: string): string {
  switch (kind) {
    case "refused":
      return "You do not have permission to perform this action."
    case "not_found":
      return "The requested resource was not found."
    case "conflict":
      return "A conflict occurred with existing data."
    case "invalid":
      return `Couldn't ${action}. Check your input and try again.`
    default:
      return `Couldn't ${action}. Please try again.`
  }
}

/** Converts an unknown error or response payload into a strongly-typed ApiError. */
export function toApiError(err: unknown, rawAction?: string): ApiError {
  if (err instanceof ApiError) {
    return err
  }

  const action = cleanAction(rawAction)

  if (isAbortError(err)) {
    return new ApiError({
      kind: "aborted",
      status: 0,
      code: "ABORTED",
      message: "Request was cancelled.",
      action,
      cause: err,
    })
  }

  if (isNetworkError(err)) {
    return networkError(action, err)
  }

  const payload = parseRawPayload(err)
  const status =
    payload.status ??
    (err instanceof Error && "status" in err && typeof err.status === "number"
      ? err.status
      : 500)
  const code = payload.code
  const details = payload.details

  const fieldList = Array.isArray(payload.errors)
    ? payload.errors
    : Array.isArray(details)
      ? details
      : undefined

  let fieldErrors: Record<string, string[]> | undefined
  if (fieldList) {
    fieldErrors = {}
    for (const item of fieldList) {
      if (isRawFieldDetail(item)) {
        const path = fieldPathOf(item)
        if (!fieldErrors[path]) {
          fieldErrors[path] = []
        }
        fieldErrors[path].push(item.message)
      }
    }
  }

  const kind = kindFor(status, code)
  const customMessage =
    payload.message ||
    (err instanceof Error && err.message ? err.message : undefined)
  const message = customMessage || defaultMessageFor(kind, action)

  return new ApiError({
    kind,
    status,
    code,
    message,
    fieldErrors,
    action,
    details,
    customMessage,
    cause: err,
  })
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError
}

export function getErrorMessage(
  err: unknown,
  fallback = "An unexpected error occurred"
): string {
  if (err instanceof ApiError && err.message.trim().length > 0) {
    return err.message
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message
  }
  if (typeof err === "string" && err.trim().length > 0) {
    return err
  }
  return fallback
}

export interface ApplyApiFormErrorOptions<TFieldValues extends FieldValues> {
  setError: UseFormSetError<TFieldValues>
  setServerError?: (msg: string | null) => void
  fieldMap?: Record<string, Path<TFieldValues>>
  messageMap?: Record<string, string>
  fallbackMessage?: string
  action?: string
  onServerError?: (msg: string) => void
}

/**
 * Handles an API error in a form by mapping domain/field errors to react-hook-form fields
 * or falling back to a general server error banner / toast callback.
 */
export function applyApiFormError<TFieldValues extends FieldValues>(
  err: unknown,
  options: ApplyApiFormErrorOptions<TFieldValues>
): ApiError {
  const apiError = toApiError(err, options.action)

  // 1. Check if specific error code maps to a form field
  const field = apiError.code ? options.fieldMap?.[apiError.code] : undefined
  if (field) {
    const mappedMsg = apiError.code
      ? options.messageMap?.[apiError.code]
      : undefined
    options.setError(field, {
      type: "server",
      message: mappedMsg || apiError.message,
    })
    options.setServerError?.(null)
    return apiError
  }

  // 2. Check if the error returned fieldErrors
  if (apiError.fieldErrors) {
    let mappedAny = false
    for (const [f, messages] of Object.entries(apiError.fieldErrors)) {
      if (messages.length > 0) {
        options.setError(f as Path<TFieldValues>, {
          type: "server",
          message: messages[0]!,
        })
        mappedAny = true
      }
    }
    if (mappedAny) {
      options.setServerError?.(null)
      return apiError
    }
  }

  // 3. Fallback to server error banner and optional top toast callback
  const msg =
    apiError.customMessage ||
    options.fallbackMessage ||
    apiError.message ||
    "An error occurred"
  options.setServerError?.(msg)
  options.onServerError?.(msg)
  return apiError
}
