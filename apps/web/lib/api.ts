import { apiClient, type ApiClient } from "./api-client"
import {
  ApiError,
  applyApiFormError,
  cleanAction,
  getErrorMessage,
  isApiError,
  networkError,
  toApiError,
  type ApiErrorKind,
  type ApplyApiFormErrorOptions,
} from "./api-error"

export {
  ApiClient,
  apiClient,
  ApiError,
  applyApiFormError,
  cleanAction,
  getErrorMessage,
  isApiError,
  networkError,
  toApiError,
  type ApiErrorKind,
  type ApplyApiFormErrorOptions,
}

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
  return (await res.json()) as T
}
