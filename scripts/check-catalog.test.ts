import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { checkCatalogs } from "./check-catalog"

describe("checkCatalogs", () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "catalog-test-"))
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it("passes when all shared dependencies use catalog: and point to root catalog", () => {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({
        name: "root",
        workspaces: {
          packages: ["packages/*"],
          catalog: {
            zod: "^4.6.7",
          },
          catalogs: {
            native: {
              nativewind: "^4.2.7",
            },
          },
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/a"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/a/package.json"),
      JSON.stringify({
        name: "@test/a",
        dependencies: {
          zod: "catalog:",
          nativewind: "catalog:native",
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/b"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/b/package.json"),
      JSON.stringify({
        name: "@test/b",
        dependencies: {
          zod: "catalog:",
          nativewind: "catalog:native",
        },
      })
    )

    const result = checkCatalogs(tmpDir)
    expect(result.success).toBe(true)
    expect(result.errors).toEqual([])
  })

  it("fails when a shared dependency uses a hard-coded version", () => {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({
        name: "root",
        workspaces: {
          packages: ["packages/*"],
          catalog: {
            zod: "^4.6.7",
          },
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/a"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/a/package.json"),
      JSON.stringify({
        name: "@test/a",
        dependencies: {
          zod: "catalog:",
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/b"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/b/package.json"),
      JSON.stringify({
        name: "@test/b",
        dependencies: {
          zod: "^4.0.0", // Hard-coded!
        },
      })
    )

    const result = checkCatalogs(tmpDir)
    expect(result.success).toBe(false)
    expect(result.errors.length).toBe(1)
    expect(result.errors[0]).toContain("[catalog:uncentralized]")
    expect(result.errors[0]).toContain("zod")
  })

  it("fails when a catalog: ref points to a missing name in default catalog", () => {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({
        name: "root",
        workspaces: {
          packages: ["packages/*"],
          catalog: {},
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/a"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/a/package.json"),
      JSON.stringify({
        name: "@test/a",
        dependencies: {
          zod: "catalog:",
        },
      })
    )

    const result = checkCatalogs(tmpDir)
    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.includes("[catalog:missing]"))).toBe(
      true
    )
  })

  it("fails when a catalog:<name> ref points to an unknown catalog or missing entry", () => {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({
        name: "root",
        workspaces: {
          packages: ["packages/*"],
          catalog: {},
          catalogs: {
            native: {},
          },
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/a"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/a/package.json"),
      JSON.stringify({
        name: "@test/a",
        dependencies: {
          foo: "catalog:unknown",
          bar: "catalog:native",
        },
      })
    )

    const result = checkCatalogs(tmpDir)
    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.includes("[catalog:unknown]"))).toBe(
      true
    )
    expect(result.errors.some((e) => e.includes("[catalog:missing]"))).toBe(
      true
    )
  })

  it("ignores peerDependencies and @krew/* packages", () => {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({
        name: "root",
        workspaces: {
          packages: ["packages/*"],
          catalog: {},
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/a"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/a/package.json"),
      JSON.stringify({
        name: "@test/a",
        peerDependencies: {
          react: ">=18",
        },
        dependencies: {
          "@krew/ui": "*",
        },
      })
    )

    fs.mkdirSync(path.join(tmpDir, "packages/b"), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, "packages/b/package.json"),
      JSON.stringify({
        name: "@test/b",
        peerDependencies: {
          react: ">=18",
        },
        dependencies: {
          "@krew/ui": "*",
        },
      })
    )

    const result = checkCatalogs(tmpDir)
    expect(result.success).toBe(true)
    expect(result.errors).toEqual([])
  })
})
