import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { assertNoSecrets, assertOutputMentions } from "./output"

let root: string
let dir: string

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "krew-deploy-"))
  dir = join(root, ".vercel/output")
  await mkdir(join(dir, "static/assets"), { recursive: true })
  await writeFile(join(dir, "static/index.html"), "<html>storybook</html>")
  await writeFile(join(dir, "static/assets/app.js"), "console.log(1)")
})

afterEach(async () => {
  await rm(root, { recursive: true, force: true })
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

async function addFunction(files: Record<string, string>) {
  await mkdir(join(dir, "functions/page.func"), { recursive: true })
  await writeFile(
    join(dir, "functions/page.func/.vc-config.json"),
    JSON.stringify({
      filePathMap: Object.fromEntries(
        Object.keys(files).map((path) => [path, path])
      ),
    })
  )
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(root, path, ".."), { recursive: true })
    await writeFile(join(root, path), content)
  }
}

describe("assertNoSecrets with a Next.js function", () => {
  it("skips a shipped symlink to a folder and still reads its target's files", async () => {
    await addFunction({
      "node_modules/.bun/react@19/node_modules/react/index.js":
        'x="tok_secret"',
    })
    await mkdir(join(root, "node_modules/.bun/node_modules"), {
      recursive: true,
    })
    await symlink(
      join(root, "node_modules/.bun/react@19/node_modules/react"),
      join(root, "node_modules/.bun/node_modules/react")
    )
    await writeFile(
      join(dir, "functions/page.func/.vc-config.json"),
      JSON.stringify({
        filePathMap: {
          "node_modules/.bun/node_modules/react":
            "node_modules/.bun/node_modules/react",
          "node_modules/.bun/react@19/node_modules/react/index.js":
            "node_modules/.bun/react@19/node_modules/react/index.js",
        },
      })
    )
    await expect(
      assertNoSecrets(dir, { VERCEL_TOKEN: "tok_secret" })
    ).rejects.toThrow(
      /VERCEL_TOKEN in .*react@19\/node_modules\/react\/index\.js/
    )
  })

  it("finds a secret in a file the function ships from outside the output", async () => {
    await addFunction({ "apps/web/.next/server/page.js": 'x="tok_secret"' })
    await expect(
      assertNoSecrets(dir, { VERCEL_TOKEN: "tok_secret" })
    ).rejects.toThrow(/VERCEL_TOKEN in .*apps\/web\/\.next\/server\/page\.js/)
  })
})

describe("assertOutputMentions", () => {
  const hosts = {
    present: "krew-api-pr-7.vercel.app",
    absent: "krew-api.vercel.app",
  }

  it("passes when the expected host is built in and the other is not", async () => {
    await writeFile(
      join(dir, "static/assets/app.js"),
      'fetch("https://krew-api-pr-7.vercel.app/health")'
    )
    await expect(assertOutputMentions(dir, hosts)).resolves.toBe(undefined)
  })

  it("fails when the expected host is in no file", async () => {
    await expect(assertOutputMentions(dir, hosts)).rejects.toThrow(
      "krew-api-pr-7.vercel.app is in no file"
    )
  })

  it("names the file that holds the forbidden host, even one a function ships", async () => {
    await writeFile(
      join(dir, "static/assets/app.js"),
      'fetch("https://krew-api-pr-7.vercel.app")'
    )
    await addFunction({
      "apps/web/.next/server/page.js": 'fetch("https://krew-api.vercel.app")',
    })
    await expect(assertOutputMentions(dir, hosts)).rejects.toThrow(
      /krew-api\.vercel\.app found in .*apps\/web\/\.next\/server\/page\.js/
    )
  })
})
