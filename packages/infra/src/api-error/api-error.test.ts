import { describe, expect, it, vi } from "vitest"

import {
  ApiError,
  apiResponse,
  applyApiFormError,
  cleanAction,
  composeAbortSignals,
  createFetchWithTimeout,
  getErrorMessage,
  isAbortError,
  isApiError,
  isTimeoutError,
  networkError,
  RequestTimeoutError,
  rpcInitOptions,
  timeoutError,
  toApiError,
} from "./index"

describe("api-error utilities (@krew/infra)", () => {
  describe("ApiError constructor overloads", () => {
    it("supports string message with options", () => {
      const err = new ApiError("Failed operation", {
        code: "SOME_CODE",
        status: 409,
      })
      expect(err.message).toBe("Failed operation")
      expect(err.code).toBe("SOME_CODE")
      expect(err.status).toBe(409)
      expect(err.kind).toBe("conflict")
    })

    it("supports object configuration parameter", () => {
      const err = new ApiError({
        kind: "not_found",
        status: 404,
        code: "NOT_FOUND",
        message: "Resource missing",
        action: "find resource",
      })
      expect(err.message).toBe("Resource missing")
      expect(err.kind).toBe("not_found")
      expect(err.status).toBe(404)
    })
  })

  describe("cleanAction", () => {
    it("cleans empty or whitespace-only action strings", () => {
      expect(cleanAction()).toBe("complete this action")
      expect(cleanAction("   ")).toBe("complete this action")
    })

    it("strips leading 'failed to' prefixes", () => {
      expect(cleanAction("failed to load departments")).toBe("load departments")
      expect(cleanAction("Failed to create department")).toBe(
        "create department"
      )
    })
  })

  describe("networkError", () => {
    it("creates an ApiError with network kind", () => {
      const err = networkError("load departments")
      expect(err).toBeInstanceOf(ApiError)
      expect(err.kind).toBe("network")
      expect(err.status).toBe(0)
      expect(err.code).toBe("NETWORK_ERROR")
      expect(err.action).toBe("load departments")
      expect(err.message).toContain("Couldn't load departments")
    })
  })

  describe("toApiError", () => {
    it("returns the same ApiError instance if passed", () => {
      const original = networkError("fetch data")
      const converted = toApiError(original)
      expect(converted).toBe(original)
    })

    it("detects abort errors", () => {
      const abort = new Error("Abort error")
      abort.name = "AbortError"
      const err = toApiError(abort, "fetch data")
      expect(err.kind).toBe("aborted")
      expect(err.code).toBe("ABORTED")
    })

    it("detects network errors from TypeError", () => {
      const typeErr = new TypeError("Failed to fetch")
      const err = toApiError(typeErr, "load items")
      expect(err.kind).toBe("network")
      expect(err.code).toBe("NETWORK_ERROR")
    })

    it("maps 404 and NOT_FOUND to not_found kind", () => {
      const err = toApiError({ status: 404, message: "Not found" }, "load")
      expect(err.kind).toBe("not_found")
      expect(err.status).toBe(404)
    })

    it("maps 409 and CONFLICT to conflict kind", () => {
      const err = toApiError(
        { code: "DEPARTMENT_NAME_EXISTS", status: 409 },
        "create department"
      )
      expect(err.kind).toBe("conflict")
      expect(err.code).toBe("DEPARTMENT_NAME_EXISTS")
    })

    it("maps 400 and VALIDATION_ERROR to invalid kind with fieldErrors", () => {
      const err = toApiError(
        {
          status: 400,
          errors: [
            { field: "name", message: "Name is too short" },
            { path: "code", message: "Code must be uppercase" },
          ],
        },
        "save"
      )
      expect(err.kind).toBe("invalid")
      expect(err.fieldErrors).toEqual({
        name: ["Name is too short"],
        code: ["Code must be uppercase"],
      })
    })
  })

  describe("getErrorMessage", () => {
    it("extracts message from ApiError, Error, string, or fallback", () => {
      expect(
        getErrorMessage(
          new ApiError({
            kind: "conflict",
            status: 409,
            message: "Duplicate resource",
            action: "save",
          })
        )
      ).toBe("Duplicate resource")
      expect(getErrorMessage(new Error("Standard error"))).toBe(
        "Standard error"
      )
      expect(getErrorMessage("Raw text")).toBe("Raw text")
      expect(getErrorMessage(null, "Default error")).toBe("Default error")
    })
  })

  describe("isApiError", () => {
    it("correctly identifies ApiError instances", () => {
      expect(isApiError(networkError())).toBe(true)
      expect(isApiError(new Error("Standard"))).toBe(false)
      expect(isApiError({})).toBe(false)
    })
  })

  describe("applyApiFormError", () => {
    it("maps mapped error code to specific form field", () => {
      const setError = vi.fn()
      const setServerError = vi.fn()

      const err = {
        status: 409,
        code: "DEPARTMENT_NAME_EXISTS",
        message: "Department name exists",
      }

      applyApiFormError(err, {
        setError,
        setServerError,
        fieldMap: {
          DEPARTMENT_NAME_EXISTS: "name",
        },
        messageMap: {
          DEPARTMENT_NAME_EXISTS: "Localized name exists",
        },
      })

      expect(setError).toHaveBeenCalledWith("name", {
        type: "server",
        message: "Localized name exists",
      })
      expect(setServerError).toHaveBeenCalledWith(null)
    })

    it("falls back to server error banner and calls onServerError if code not in fieldMap", () => {
      const setError = vi.fn()
      const setServerError = vi.fn()
      const onServerError = vi.fn()

      const err = {
        status: 500,
        message: "Database connection failed",
      }

      applyApiFormError(err, {
        setError,
        setServerError,
        onServerError,
        fieldMap: {
          DEPARTMENT_NAME_EXISTS: "name",
        },
        fallbackMessage: "Failed to create resource",
      })

      expect(setError).not.toHaveBeenCalled()
      expect(setServerError).toHaveBeenCalledWith("Database connection failed")
      expect(onServerError).toHaveBeenCalledWith("Database connection failed")
    })

    it("does not surface server errors or toasts for aborted requests", () => {
      const setError = vi.fn()
      const setServerError = vi.fn()
      const onServerError = vi.fn()

      const abortErr = new Error("The operation was aborted")
      abortErr.name = "AbortError"

      const result = applyApiFormError(abortErr, {
        setError,
        setServerError,
        onServerError,
        action: "save department",
      })

      expect(result.kind).toBe("aborted")
      expect(setError).not.toHaveBeenCalled()
      expect(setServerError).not.toHaveBeenCalled()
      expect(onServerError).not.toHaveBeenCalled()
    })
  })

  describe("abort and timeout utilities", () => {
    it("identifies abort and timeout errors across representations", () => {
      const abortErr = new Error("Aborted")
      abortErr.name = "AbortError"
      const timeoutErr = new RequestTimeoutError()

      expect(isAbortError(abortErr)).toBe(true)
      expect(isAbortError({ name: "AbortError" })).toBe(true)
      expect(isAbortError(toApiError(abortErr))).toBe(true)
      expect(isAbortError(timeoutErr)).toBe(false)

      expect(isTimeoutError(timeoutErr)).toBe(true)
      expect(isTimeoutError(toApiError(timeoutErr, "load roles"))).toBe(true)
      expect(isTimeoutError(abortErr)).toBe(false)

      const mappedTimeout = toApiError(timeoutErr, "load roles")
      expect(mappedTimeout.kind).toBe("network")
      expect(mappedTimeout.status).toBe(408)
      expect(mappedTimeout.code).toBe("TIMEOUT")
      expect(mappedTimeout.message).toContain("timed out")
      expect(timeoutError("load roles").code).toBe("TIMEOUT")
    })

    it("builds rpcInitOptions only when signal is present", () => {
      expect(rpcInitOptions()).toEqual([])
      expect(rpcInitOptions({})).toEqual([])
      const controller = new AbortController()
      expect(rpcInitOptions({ signal: controller.signal })).toEqual([
        { init: { signal: controller.signal } },
      ])
    })

    it("composes signals with AbortSignal.any and fallback listeners", () => {
      const c1 = new AbortController()
      const c2 = new AbortController()

      const empty = composeAbortSignals(undefined, undefined)
      expect(empty.signal).toBeUndefined()

      const single = composeAbortSignals(c1.signal, undefined)
      expect(single.signal).toBe(c1.signal)

      const originalAny = (AbortSignal as unknown as { any?: unknown }).any
      try {
        ;(AbortSignal as unknown as { any?: unknown }).any = undefined

        const { signal, cleanup } = composeAbortSignals(c1.signal, c2.signal)
        expect(signal).toBeDefined()
        expect(signal?.aborted).toBe(false)

        c2.abort("cancelled-2")
        expect(signal?.aborted).toBe(true)
        cleanup()

        const already = new AbortController()
        already.abort("already")
        const c3 = new AbortController()
        const preAborted = composeAbortSignals(already.signal, c3.signal)
        expect(preAborted.signal?.aborted).toBe(true)
        preAborted.cleanup()
      } finally {
        ;(AbortSignal as unknown as { any?: unknown }).any = originalAny
      }
    })

    it("createFetchWithTimeout aborts hung requests as TimeoutError and preserves caller AbortError", async () => {
      vi.useFakeTimers()
      try {
        const baseFetch = vi.fn(
          (_input: RequestInfo | URL, init?: RequestInit) =>
            new Promise<Response>((_resolve, reject) => {
              init?.signal?.addEventListener(
                "abort",
                () => {
                  const err = new Error("Aborted")
                  err.name = "AbortError"
                  reject(err)
                },
                { once: true }
              )
            })
        ) as unknown as typeof fetch

        const timedFetch = createFetchWithTimeout({
          fetch: baseFetch,
          timeoutMs: 100,
        })

        const timeoutPromise = timedFetch("http://localhost/test")
        const timeoutAssertion =
          expect(timeoutPromise).rejects.toThrow(RequestTimeoutError)
        await vi.advanceTimersByTimeAsync(100)
        await timeoutAssertion

        const externalController = new AbortController()
        const abortPromise = timedFetch("http://localhost/test", {
          signal: externalController.signal,
        })
        externalController.abort()
        await expect(abortPromise).rejects.toMatchObject({ name: "AbortError" })

        const customReasonFetch = vi.fn(
          (_input: RequestInfo | URL, init?: RequestInit) =>
            Promise.reject(init?.signal?.reason)
        ) as unknown as typeof fetch
        const customTimedFetch = createFetchWithTimeout({
          fetch: customReasonFetch,
          timeoutMs: 100,
        })
        const preAborted = new AbortController()
        preAborted.abort("user-cancelled")
        await expect(
          customTimedFetch("http://localhost/test", {
            signal: preAborted.signal,
          })
        ).rejects.toMatchObject({ name: "AbortError" })
      } finally {
        vi.useRealTimers()
      }
    })

    it("apiResponse normalizes rejected AbortError and TimeoutError", async () => {
      const abortErr = new Error("Aborted")
      abortErr.name = "AbortError"
      await expect(
        apiResponse(Promise.reject(abortErr), "load items")
      ).rejects.toMatchObject({
        kind: "aborted",
        code: "ABORTED",
        name: "AbortError",
      })

      await expect(
        apiResponse(Promise.reject(new RequestTimeoutError()), "load items")
      ).rejects.toMatchObject({
        kind: "network",
        status: 408,
        code: "TIMEOUT",
      })
    })
  })
})
