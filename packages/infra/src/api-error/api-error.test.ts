import { describe, expect, it, vi } from "vitest"

import {
  ApiError,
  applyApiFormError,
  cleanAction,
  getErrorMessage,
  isApiError,
  networkError,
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
  })
})
