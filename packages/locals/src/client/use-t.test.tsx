import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { useT } from "./use-t"

function ConsumerWithoutProvider() {
  useT()
  return null
}

describe("useT Hook", () => {
  it("throws descriptive error when invoked outside LocalsProvider", () => {
    expect(() => renderToString(<ConsumerWithoutProvider />)).toThrowError(
      "[locals] useT() must be used within a <LocalsProvider>."
    )
  })
})
