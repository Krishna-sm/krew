import { describe, expect, it, vi } from "vitest"

import {
  assertProjectName,
  buildArgs,
  createVercelApi,
  deployArgs,
  deployPrebuilt,
  parseDeployOutput,
  parseDeployTarget,
  readVercelEnv,
  removePreview,
  type VercelEnv,
} from "./vercel"

const env: VercelEnv = {
  VERCEL_TOKEN: "tok",
  VERCEL_ORG_ID: "team_1",
  VERCEL_PROJECT_ID: "prj_1",
}

function fakeVercel(routes: Record<string, () => Response>) {
  const calls: string[] = []
  const fetchImpl = vi.fn(async (input: string | URL | Request, init) => {
    const url = new URL(String(input))
    const key = `${init?.method} ${url.pathname}${url.searchParams.get("until") ? `?until=${url.searchParams.get("until")}` : ""}`
    calls.push(key)
    const route = routes[key]
    return route ? route() : new Response("not found", { status: 404 })
  })
  return { api: createVercelApi(env, fetchImpl as typeof fetch), calls }
}

const json = (body: unknown) => () => Response.json(body)

describe("readVercelEnv", () => {
  it("refuses to run without both Vercel ids", () => {
    expect(() => readVercelEnv({ VERCEL_TOKEN: "tok" })).toThrow(
      "missing VERCEL_ORG_ID, VERCEL_PROJECT_ID"
    )
    expect(() => readVercelEnv({ ...env, VERCEL_PROJECT_ID: "" })).toThrow(
      "missing VERCEL_PROJECT_ID"
    )
    expect(readVercelEnv({ ...env, OTHER: "x" })).toEqual(env)
  })
})

describe("assertProjectName", () => {
  it("fails when the project id points at another app", async () => {
    const { api } = fakeVercel({
      "GET /v9/projects/prj_1": json({ name: "krew-api" }),
    })
    await expect(assertProjectName(api, env, "krew-storybook")).rejects.toThrow(
      'is project "krew-api", expected "krew-storybook"'
    )
    await expect(assertProjectName(api, env, "krew-api")).resolves.toBe(
      undefined
    )
  })
})

describe("parseDeployOutput", () => {
  it("reads the bare CI shape and the wrapped agent shape", () => {
    const url = "https://krew-storybook-abc.vercel.app"
    expect(parseDeployOutput(JSON.stringify({ url }))).toBe(url)
    expect(parseDeployOutput(JSON.stringify({ deployment: { url } }))).toBe(url)
  })

  it("fails on output without a deployment url", () => {
    expect(() => parseDeployOutput(JSON.stringify({ id: "x" }))).toThrow()
    expect(() => parseDeployOutput("https://plain.vercel.app")).toThrow()
  })
})

describe("parseDeployTarget", () => {
  it("reads --prod or --pr", () => {
    expect(parseDeployTarget(["--prod"])).toEqual({ prod: true })
    expect(parseDeployTarget(["--pr", "7"])).toEqual({ pr: "7" })
  })

  it("refuses both, neither or an empty PR", () => {
    for (const args of [[], ["--prod", "--pr", "7"], ["--pr", ""]])
      expect(() => parseDeployTarget(args)).toThrow(
        "pass exactly one of --prod or --pr <number>"
      )
  })
})

describe("buildArgs", () => {
  it("builds for the target that deploy deploys to", () => {
    for (const target of [{ prod: true as const }, { pr: "7" }])
      expect(buildArgs(target).includes("--prod")).toBe(
        deployArgs("/app", target).includes("--prod")
      )
    expect(buildArgs({ prod: true })).toEqual(["build", "--prod"])
    expect(buildArgs({ pr: "7" })).toEqual(["build"])
  })
})

describe("deployArgs", () => {
  it("always asks for JSON and never passes --yes", () => {
    for (const target of [{ prod: true as const }, { pr: "7" }]) {
      const args = deployArgs("/app", target)
      expect(args.slice(0, 4)).toEqual([
        "deploy",
        "--prebuilt",
        "--format",
        "json",
      ])
      expect(args).not.toContain("--yes")
    }
  })

  it("tags a preview with its PR and passes no --env unless given", () => {
    expect(deployArgs("/app", { pr: "7" })).toEqual([
      "deploy",
      "--prebuilt",
      "--format",
      "json",
      "--cwd",
      "/app",
      "--meta",
      "pr=7",
    ])
    expect(deployArgs("/app", { prod: true }, { A: "1" })).toEqual([
      "deploy",
      "--prebuilt",
      "--format",
      "json",
      "--cwd",
      "/app",
      "--prod",
      "--env",
      "A=1",
    ])
  })

  it("returns the url the CLI printed", async () => {
    const run = vi.fn(async () =>
      JSON.stringify({ deployment: { url: "https://x.vercel.app" } })
    )
    await expect(
      deployPrebuilt({ cwd: "/app", target: { prod: true } }, run)
    ).resolves.toBe("https://x.vercel.app")
  })
})

describe("removePreview", () => {
  const page1 = {
    deployments: [
      { uid: "d1", url: "pr7-a.vercel.app", target: null, meta: { pr: "7" } },
      {
        uid: "prod",
        url: "prod.vercel.app",
        target: "production",
        meta: { pr: "7" },
      },
      { uid: "d2", url: "pr8.vercel.app", target: null, meta: { pr: "8" } },
    ],
    pagination: { next: 100 },
  }
  const page2 = {
    deployments: [
      {
        uid: "d3",
        url: "pr7-b.vercel.app",
        target: "preview",
        meta: { pr: "7" },
      },
      { uid: "d4", url: "nometa.vercel.app", target: null, meta: null },
    ],
    pagination: { next: null },
  }

  it("removes every page's PR previews and the alias, never production", async () => {
    const { api, calls } = fakeVercel({
      "GET /v6/deployments": json(page1),
      "GET /v6/deployments?until=100": json(page2),
      "DELETE /v2/aliases/krew-storybook-pr-7.vercel.app": json({}),
      "DELETE /v13/deployments/d1": json({}),
      "DELETE /v13/deployments/d3": json({}),
    })
    const removed = await removePreview(api, env, {
      pr: "7",
      alias: "krew-storybook-pr-7.vercel.app",
    })
    expect(removed).toEqual(["pr7-a.vercel.app", "pr7-b.vercel.app"])
    expect(calls).not.toContain("DELETE /v13/deployments/prod")
    expect(calls).not.toContain("DELETE /v13/deployments/d2")
  })

  it("is a no-op on a rerun after everything is gone", async () => {
    const { api, calls } = fakeVercel({
      "GET /v6/deployments": json({
        deployments: [page1.deployments[1]],
        pagination: { next: null },
      }),
    })
    await expect(
      removePreview(api, env, {
        pr: "7",
        alias: "krew-storybook-pr-7.vercel.app",
      })
    ).resolves.toEqual([])
    expect(calls.filter((call) => call.startsWith("DELETE /v13"))).toEqual([])
  })

  it("fails when listing deployments fails", async () => {
    const { api } = fakeVercel({
      "GET /v6/deployments": () => new Response("nope", { status: 403 }),
    })
    await expect(
      removePreview(api, env, { pr: "7", alias: "x-pr-7.vercel.app" })
    ).rejects.toThrow("GET /v6/deployments -> 403 nope")
  })
})
