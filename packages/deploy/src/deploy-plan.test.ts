import { describe, expect, it } from "vitest"

import {
  cleanupPreviews,
  deployApi,
  deployBlockers,
  deployStorybook,
  deployWeb,
  type DeployDeps,
} from "./deploy-plan"
import type { RunOptions } from "./shell"

interface Call {
  cmd: string
  env: Record<string, string | undefined>
  cwd?: string
}

function fakeDeps(entries: Record<string, string>) {
  const calls: Call[] = []
  const events: string[] = []
  const record = (cmd: string[], options: RunOptions = {}) => {
    calls.push({ cmd: cmd.join(" "), env: options.env ?? {}, cwd: options.cwd })
    events.push(cmd.join(" "))
  }
  const deps: DeployDeps = {
    env: new Map(Object.entries(entries)),
    sha: "abc123",
    shell: {
      run: async (cmd, options) => record(cmd, options),
      capture: async (cmd, options) => {
        record(cmd, options)
        return "Deploying...\nhttps://krew-x-123.vercel.app"
      },
    },
    smoke: async (bases, paths) => {
      events.push(`smoke ${bases.join(",")} ${paths.join(",")}`)
    },
    waitForCors: async (api, origin) => {
      events.push(`cors ${api} ${origin}`)
    },
    openNeonBranch: async (name) => {
      events.push(`neon open ${name}`)
      return { pooled: "postgres://pooled", direct: "postgres://direct" }
    },
    upsertPrComment: async (pr, marker) => {
      events.push(`comment ${pr} ${marker}`)
    },
    log: () => {},
  }
  return { deps, calls, events }
}

const common = {
  VERCEL_TOKEN: "token",
  VERCEL_ORG_ID: "team",
  VERCEL_API_PROJECT_ID: "prj_api",
  VERCEL_WEB_PROJECT_ID: "prj_web",
  VERCEL_STORYBOOK_PROJECT_ID: "prj_sb",
  CORS_ORIGINS: "https://krew-web-two.vercel.app",
  WEB_APP_URL: "https://krew-web-two.vercel.app",
  BETTER_AUTH_SECRET: "secret",
}

describe("deployApi", () => {
  it("previews on the PR's Neon branch, migrating with the direct URL and serving the pooled one", async () => {
    const { deps, calls, events } = fakeDeps({
      ...common,
      NEON_API_KEY: "k",
      NEON_PROJECT_ID: "p",
    })
    const url = await deployApi(deps, { pr: "42" })

    expect(url).toBe("https://krew-api-pr-42.vercel.app")
    expect(events[0]).toBe("neon open pr-42")
    const migrate = calls.find((call) => call.cmd.includes("db:migrate"))
    expect(migrate?.env.DATABASE_URL).toBe("postgres://direct")
    const deploy = calls.find((call) => call.cmd.includes("vercel-deploy.ts"))
    expect(deploy?.cmd).toBe("bun apps/api/scripts/vercel-deploy.ts --pr 42")
    expect(deploy?.env).toMatchObject({
      DATABASE_URL: "postgres://pooled",
      VERCEL_PROJECT_ID: "prj_api",
      BETTER_AUTH_URL: "https://krew-api-pr-42.vercel.app",
      WEB_APP_URL: "https://krew-web-pr-42.vercel.app",
      CORS_ORIGINS:
        "https://krew-web-two.vercel.app,https://krew-web-pr-42.vercel.app",
      OTEL_SERVICE_VERSION: "abc123",
    })
    expect(events).toContain(
      "vercel alias set https://krew-x-123.vercel.app krew-api-pr-42.vercel.app"
    )
    expect(events.at(-1)).toBe("comment 42 <!-- deploy-api-preview -->")
  })

  it("deploys production against the production database and never comments", async () => {
    const { deps, calls, events } = fakeDeps({
      ...common,
      DATABASE_URL: "postgres://prod-pooled",
      DATABASE_MIGRATION_URL: "postgres://prod-direct",
    })
    const url = await deployApi(deps, { prod: true })

    expect(url).toBe("https://krew-api.vercel.app")
    expect(
      calls.find((call) => call.cmd.includes("db:migrate"))?.env.DATABASE_URL
    ).toBe("postgres://prod-direct")
    expect(
      calls.find((call) => call.cmd.includes("vercel-deploy.ts"))?.env
    ).toMatchObject({
      DATABASE_URL: "postgres://prod-pooled",
      BETTER_AUTH_URL: "https://krew-api.vercel.app",
    })
    expect(
      events.some(
        (event) => event.startsWith("neon") || event.startsWith("comment")
      )
    ).toBe(false)
    expect(events.some((event) => event.startsWith("vercel alias"))).toBe(false)
  })

  it("refuses production without the database URLs", async () => {
    const { deps } = fakeDeps(common)
    await expect(deployApi(deps, { prod: true })).rejects.toThrow(
      "DATABASE_URL"
    )
  })
})

describe("deployWeb", () => {
  it("builds the preview against the API preview and waits for its CORS", async () => {
    const { deps, calls, events } = fakeDeps(common)
    await deployWeb(deps, { pr: "7" })

    const build = calls.find((call) => call.cmd.includes("vercel-build.ts"))
    const preview = {
      NEXT_PUBLIC_APP_URL: "https://krew-web-pr-7.vercel.app",
      NEXT_PUBLIC_API_URL: "https://krew-api-pr-7.vercel.app",
      API_INTERNAL_URL: "https://krew-api-pr-7.vercel.app",
      VERCEL_PROJECT_ID: "prj_web",
    }
    expect(build?.env).toMatchObject(preview)
    expect(
      calls.find((call) => call.cmd.includes("vercel-deploy.ts"))?.env
    ).toMatchObject({ ...preview, OTEL_SERVICE_VERSION: "abc123" })
    expect(events).toContain(
      "cors https://krew-api-pr-7.vercel.app https://krew-web-pr-7.vercel.app"
    )
  })

  it("builds production against the production API and its own URL", async () => {
    const { deps, calls, events } = fakeDeps(common)
    await deployWeb(deps, { prod: true })

    expect(
      calls.find((call) => call.cmd.includes("vercel-build.ts"))?.env
    ).toMatchObject({
      NEXT_PUBLIC_APP_URL: "https://krew-web-two.vercel.app",
      NEXT_PUBLIC_API_URL: "https://krew-api.vercel.app",
    })
    expect(events.some((event) => event.startsWith("cors"))).toBe(false)
  })
})

describe("deployStorybook", () => {
  it("builds Storybook locally before writing the Vercel output", async () => {
    const { deps, calls } = fakeDeps(common)
    await deployStorybook(deps, { prod: true })
    expect(calls.slice(0, 2).map((call) => call.cmd)).toEqual([
      "bun run build",
      "bun run --cwd apps/storybook build:vercel",
    ])
    expect(calls[0]?.cwd).toBe("apps/storybook")
  })
})

describe("deployBlockers", () => {
  const ready = {
    branch: "main",
    clean: true,
    head: "a",
    originMain: "a",
    verified: true,
  }

  it("lets a verified, pushed main deploy to production", () => {
    expect(deployBlockers({ prod: true }, ready)).toEqual([])
  })

  it("keeps production on an up-to-date main", () => {
    expect(
      deployBlockers({ prod: true }, { ...ready, branch: "feat/x" })
    ).toEqual(["production deploys from main, not feat/x"])
    expect(
      deployBlockers({ prod: true }, { ...ready, originMain: "b" })
    ).toEqual([
      "local main is not the same commit as origin/main; pull or push first",
    ])
  })

  it("lets a preview deploy from any branch once it is clean and verified", () => {
    expect(
      deployBlockers(
        { pr: "1" },
        { ...ready, branch: "feat/x", originMain: "b" }
      )
    ).toEqual([])
    expect(
      deployBlockers({ pr: "1" }, { ...ready, clean: false, verified: false })
    ).toHaveLength(2)
  })
})

describe("cleanupPreviews", () => {
  it("removes every app's preview and the Neon branch", async () => {
    const { deps, events } = fakeDeps(common)
    await cleanupPreviews(deps, "9")
    expect(events).toEqual([
      "bun packages/deploy/src/cli/remove-preview.ts --pr 9 --host krew-api-pr-9.vercel.app",
      "bun packages/deploy/src/cli/remove-preview.ts --pr 9 --host krew-web-pr-9.vercel.app",
      "bun packages/deploy/src/cli/remove-preview.ts --pr 9 --host krew-storybook-pr-9.vercel.app",
      "bun apps/api/scripts/neon-preview-branch.ts close pr-9",
    ])
  })
})
