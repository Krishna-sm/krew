import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { IMMUTABLE_CACHE_CONTROL, writeVercelOutput } from "./vercel-output"

let root: string

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "krew-storybook-"))
})

afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

async function writeBuild() {
  await mkdir(join(root, "storybook-static/assets"), { recursive: true })
  await writeFile(join(root, "storybook-static/index.html"), "manager")
  await writeFile(join(root, "storybook-static/iframe.html"), "preview")
  await writeFile(join(root, "storybook-static/assets/iframe-abc123.js"), "js")
}

describe("writeVercelOutput", () => {
  it("copies the build into static/ and writes the route config", async () => {
    await writeBuild()
    const output = await writeVercelOutput(root)
    expect(await readFile(join(output, "static/iframe.html"), "utf8")).toBe(
      "preview"
    )
    expect(
      await readFile(join(output, "static/assets/iframe-abc123.js"), "utf8")
    ).toBe("js")

    const config = JSON.parse(
      await readFile(join(output, "config.json"), "utf8")
    )
    expect(config).toEqual({
      version: 3,
      routes: [
        { handle: "filesystem" },
        { handle: "hit" },
        {
          src: "^/assets/(.*)$",
          headers: { "cache-control": IMMUTABLE_CACHE_CONTROL },
          continue: true,
        },
      ],
    })
  })

  it("has no route after the filesystem misses, so unknown paths 404", async () => {
    await writeBuild()
    const config = JSON.parse(
      await readFile(join(await writeVercelOutput(root), "config.json"), "utf8")
    )
    const routes = config.routes as { handle?: string; dest?: string }[]
    expect(routes.some((route) => route.handle === "miss")).toBe(false)
    expect(routes.some((route) => route.dest !== undefined)).toBe(false)
  })

  it("fails without a Storybook build", async () => {
    await expect(writeVercelOutput(root)).rejects.toThrow("no iframe.html")
  })
})
