import { describe, expect, it, vi } from "vitest"

import {
  extractPlaceholders,
  flattenKeys,
  runValidation,
} from "./check-locales"

describe("check-locales CLI utilities", () => {
  it("flattens nested object keys into dot-separated strings", () => {
    const data = {
      title: "Page",
      actions: {
        create: "Create",
        nested: {
          deep: "Deep",
        },
      },
    }

    const flat = flattenKeys(data)
    expect(flat.get("title")).toBe("Page")
    expect(flat.get("actions.create")).toBe("Create")
    expect(flat.get("actions.nested.deep")).toBe("Deep")
    expect(flat.size).toBe(3)
  })

  it("extracts and sorts parameter placeholders", () => {
    expect(extractPlaceholders("Hello {{name}}, code is {code}")).toEqual([
      "code",
      "name",
    ])
    expect(extractPlaceholders("No placeholders here")).toEqual([])
    expect(extractPlaceholders("Repeated {id} and {id}")).toEqual(["id", "id"])
  })

  it("verifies production locale resources pass parity check", () => {
    const exitSpy = vi
      .spyOn(process, "exit")
      .mockImplementation((() => {}) as never)
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    runValidation()

    expect(exitSpy).not.toHaveBeenCalled()
    expect(errorSpy).not.toHaveBeenCalled()
    expect(logSpy).toHaveBeenCalledWith(
      "✅ All locales verified successfully. Parity check passed."
    )

    exitSpy.mockRestore()
    errorSpy.mockRestore()
    logSpy.mockRestore()
  })
})
