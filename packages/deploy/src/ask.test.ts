import { PassThrough } from "node:stream"

import { describe, expect, it } from "vitest"

import { ask } from "./ask"

function streams() {
  const input = new PassThrough()
  const output = new PassThrough()
  output.resume()
  return { input, output }
}

describe("ask", () => {
  it("returns the trimmed answer", async () => {
    const { input, output } = streams()
    const answer = ask("Deploy? ", input, output)
    input.write("  deploy production \n")
    expect(await answer).toBe("deploy production")
  })

  it("stops reading the input once answered, so the process can exit", async () => {
    const { input, output } = streams()
    const answer = ask("Deploy? ", input, output)
    input.write("deploy production\n")
    await answer
    expect(input.listenerCount("data")).toBe(0)
    expect(input.listenerCount("keypress")).toBe(0)
  })
})
