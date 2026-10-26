import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { assertNoSecrets } from "./output"

let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "krew-deploy-"))
  await mkdir(join(dir, "static/assets"), { recursive: true })
  await writeFile(join(dir, "static/index.html"), "<html>storybook</html>")
  await writeFile(join(dir, "static/assets/app.js"), "console.log(1)")
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe("assertNoSecrets", () => {
  it("passes a clean output", async () => {
    await expect(
      assertNoSecrets(dir, { VERCEL_TOKEN: "tok_secret" })
    ).resolves.toBe(undefined)
  })

  it("names the secret and the file it leaked into, in nested folders", async () => {
    await writeFile(join(dir, "static/assets/env.js"), 'const t="tok_secret"')
    await expect(
      assertNoSecrets(dir, { VERCEL_TOKEN: "tok_secret", OTHER: "nope" })
    ).rejects.toThrow(/VERCEL_TOKEN in .*static\/assets\/env\.js/)
  })

  it("refuses an empty value, which would match every file", async () => {
    await expect(assertNoSecrets(dir, { VERCEL_ORG_ID: "" })).rejects.toThrow(
      "VERCEL_ORG_ID is empty"
    )
  })
})
