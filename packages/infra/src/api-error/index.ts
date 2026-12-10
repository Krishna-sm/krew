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

export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000

export interface ApiRequestOptions {
  signal?: AbortSignal
}

export class RequestTimeoutError extends Error {
  constructor(message = "Request timed out.") {
    super(message)
    this.name = "TimeoutError"
  }
}

/**
 * Composes multiple optional AbortSignals into one signal, using AbortSignal.any
 * when available and falling back to event listeners for older runtimes (e.g. Hermes).
 */
export function composeAbortSignals(
  ...signals: Array<AbortSignal | undefined>
): { signal: AbortSignal | undefined; cleanup: () => void } {
  const active = signals.filter((s): s is AbortSignal => Boolean(s))
  if (active.length === 0) {
    return { signal: undefined, cleanup: () => {} }
  }
  if (active.length === 1) {
    return { signal: active[0], cleanup: () => {} }
  }

  const abortSignalAny = (
    AbortSignal as typeof AbortSignal & {
      any?: (signals: AbortSignal[]) => AbortSignal
    }
  ).any
  if (typeof abortSignalAny === "function") {
    return { signal: abortSignalAny(active), cleanup: () => {} }
  }

  const controller = new AbortController()
  const alreadyAborted = active.find((s) => s.aborted)
  if (alreadyAborted) {
    controller.abort(alreadyAborted.reason)
    return { signal: controller.signal, cleanup: () => {} }
  }

  const listeners: Array<{ signal: AbortSignal; handler: () => void }> = []
  const cleanup = () => {
    for (const { signal, handler } of listeners) {
      signal.removeEventListener("abort", handler)
    }
    listeners.length = 0
  }

  for (const sig of active) {
    const handler = () => {
      cleanup()
      controller.abort(sig.reason)
    }
    sig.addEventListener("abort", handler, { once: true })
    listeners.push({ signal: sig, handler })
  }

  return { signal: controller.signal, cleanup }
}

function toAbortError(cause: unknown): Error {
  const err = new Error("The operation was aborted.", { cause })
  err.name = "AbortError"
  return err
}

function hasErrorName(err: unknown, name: string): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: unknown }).name === name
  )
}

/**
 * Wraps fetch with a default AbortController timeout while preserving any caller-supplied AbortSignal.
 */
export function createFetchWithTimeout(options?: {
  fetch?: typeof fetch
  timeoutMs?: number
}): typeof fetch {
  const baseFetch =
    options?.fetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args))
  const timeoutMs = options?.timeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS

  const wrappedFetch = async (
    input: Parameters<typeof fetch>[0],
    init?: Parameters<typeof fetch>[1]
  ): Promise<Response> => {
    const externalSignal = init?.signal ?? undefined
    if (
      externalSignal?.aborted ||
      timeoutMs <= 0 ||
      !Number.isFinite(timeoutMs)
    ) {
      try {
        return await baseFetch(input, init)
      } catch (err) {
        if (externalSignal?.aborted && !isAbortError(err)) {
          throw toAbortError(err)
        }
        throw err
      }
    }

    const timeoutController = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      timeoutController.abort(new RequestTimeoutError())
    }, timeoutMs)

    const { signal, cleanup } = composeAbortSignals(
      externalSignal,
      timeoutController.signal
    )

    try {
      return await baseFetch(input, { ...init, signal })
    } catch (err) {
      if (timedOut && !externalSignal?.aborted) {
        throw new RequestTimeoutError()
      }
      if (externalSignal?.aborted && !isAbortError(err)) {
        throw toAbortError(err)
      }
      throw err
    } finally {
      clearTimeout(timer)
      cleanup()
    }
  }

  return wrappedFetch as typeof fetch
}

/** Returns optional Hono RPC request options with `init.signal` only when a signal is supplied. */
export function rpcInitOptions(
  options?: ApiRequestOptions
): [{ init: { signal: AbortSignal } }] | [] {
  return options?.signal ? [{ init: { signal: options.signal } }] : []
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

/** Creates an ApiError representing a timed-out request. */
export function timeoutError(action?: string, cause?: unknown): ApiError {
  const clean = cleanAction(action)
  const message = `Request to ${clean} timed out. Please try again.`
  return new ApiError({
    kind: "network",
    status: 408,
    code: "TIMEOUT",
    message,
    userMessage: message,
    action: clean,
    cause,
  })
}

/** Returns true when an error represents an intentional request cancellation (AbortError). */
export function isAbortError(err: unknown): boolean {
  if (err instanceof ApiError) return err.kind === "aborted"
  return hasErrorName(err, "AbortError")
}

/** Returns true when an error represents a request timeout. */
export function isTimeoutError(err: unknown): boolean {
  if (err instanceof ApiError) return err.code === "TIMEOUT"
  return hasErrorName(err, "TimeoutError")
}

function isNetworkError(err: unknown): boolean {
  return (
    err instanceof TypeError &&
    /failed to fetch|network request failed|networkerror|network error|load failed|fetch failed|the internet connection appears to be offline/i.test(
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

  if (isTimeoutError(err)) {
    return timeoutError(action, err)
  }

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

/** Extracts a structured ApiError from a non-OK HTTP response. */
export async function extractErrorFromResponse(
  res: { status?: number; json: () => Promise<unknown> },
  action?: string
): Promise<never> {
  const body: unknown = await res.json().catch(() => ({}))
  const parsed = typeof body === "object" && body !== null ? body : {}
  const status = typeof res.status === "number" ? res.status : 500
  const code =
    "code" in parsed && typeof parsed.code === "string"
      ? parsed.code
      : "error" in parsed && typeof parsed.error === "string"
        ? parsed.error
        : undefined
  const message =
    "message" in parsed && typeof parsed.message === "string"
      ? parsed.message
      : undefined
  const details = "details" in parsed ? parsed.details : undefined
  const errors = "errors" in parsed ? parsed.errors : undefined

  throw toApiError({ status, code, message, details, errors }, action)
}

/**
 * Awaits an RPC/fetch response promise, normalizes aborts/timeouts/network/HTTP errors
 * via `toApiError`, and returns parsed JSON (or `null` on HTTP 204).
 */
export async function apiResponse<T>(
  resPromise: Promise<{
    ok: boolean
    status?: number
    json: () => Promise<unknown>
  }>,
  action?: string
): Promise<T> {
  let res: { ok: boolean; status?: number; json: () => Promise<unknown> }
  try {
    res = await resPromise
  } catch (err) {
    throw toApiError(err, action)
  }

  if (!res.ok) {
    await extractErrorFromResponse(res, action)
  }
  if (res.status === 204) {
    return null as unknown as T
  }
  try {
    return (await res.json()) as T
  } catch (err) {
    throw toApiError(err, action)
  }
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
  if (apiError.kind === "aborted") {
    return apiError
  }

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
