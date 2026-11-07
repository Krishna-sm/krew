import type { Shell } from "./shell"
import type { DeployTarget } from "./vercel"

export type App = "api" | "web" | "storybook"

export const APPS: App[] = ["api", "web", "storybook"]

export const PRODUCTION_URLS: Record<App, string> = {
  api: "https://krew-api.vercel.app",
  web: "https://krew-web-two.vercel.app",
  storybook: "https://krew-storybook.vercel.app",
}

const PROJECT_ID_KEYS: Record<App, string> = {
  api: "VERCEL_API_PROJECT_ID",
  web: "VERCEL_WEB_PROJECT_ID",
  storybook: "VERCEL_STORYBOOK_PROJECT_ID",
}

const SMOKE_PATHS: Record<App, string[]> = {
  api: ["/health"],
  web: ["/login"],
  storybook: ["/", "/iframe.html"],
}

export interface RepoState {
  branch: string
  clean: boolean
  head: string
  originMain: string
  verified: boolean
}

export function deployBlockers(
  target: DeployTarget,
  repo: RepoState
): string[] {
  const blockers: string[] = []
  if (!repo.clean) blockers.push("the working tree has uncommitted changes")
  if (!repo.verified)
    blockers.push(
      "this commit has not passed the local checks; run `bun run verify`"
    )
  if ("prod" in target) {
    if (repo.branch !== "main")
      blockers.push(`production deploys from main, not ${repo.branch}`)
    else if (repo.head !== repo.originMain)
      blockers.push(
        "local main is not the same commit as origin/main; pull or push first"
      )
  }
  return blockers
}

export const previewHost = (app: App, pr: string) =>
  `krew-${app}-pr-${pr}.vercel.app`

export interface DeployDeps {
  shell: Shell
  env: Map<string, string>
  sha: string
  smoke(bases: string[], paths: string[]): Promise<void>
  waitForCors(apiUrl: string, origin: string): Promise<void>
  openNeonBranch(
    name: string,
    env: Env
  ): Promise<{ pooled: string; direct: string }>
  upsertPrComment(pr: string, marker: string, body: string): Promise<void>
  log(line: string): void
}

type Env = Record<string, string | undefined>

const targetArgs = (target: DeployTarget) =>
  "prod" in target ? ["--prod"] : ["--pr", target.pr]

function vercelEnv(deps: DeployDeps, app: App): Env {
  return {
    VERCEL_TOKEN: deps.env.get("VERCEL_TOKEN"),
    VERCEL_ORG_ID: deps.env.get("VERCEL_ORG_ID"),
    VERCEL_PROJECT_ID: deps.env.get(PROJECT_ID_KEYS[app]),
  }
}

function required(deps: DeployDeps, name: string): string {
  const value = deps.env.get(name)
  if (!value) throw new Error(`deploy: ${name} is not set in the env file`)
  return value
}

const pick = (deps: DeployDeps, names: string[]): Env =>
  Object.fromEntries(names.map((name) => [name, deps.env.get(name)]))

async function deployAndCheck(
  deps: DeployDeps,
  app: App,
  target: DeployTarget,
  script: string,
  env: Env
): Promise<string> {
  const url = (
    await deps.shell.capture(["bun", script, ...targetArgs(target)], { env })
  )
    .split("\n")
    .at(-1)
  if (!url?.startsWith("https://"))
    throw new Error(`deploy ${app}: ${script} printed no deployment URL`)
  await deps.smoke([url], SMOKE_PATHS[app])
  if ("prod" in target) {
    await deps.smoke([PRODUCTION_URLS[app]], SMOKE_PATHS[app])
    return PRODUCTION_URLS[app]
  }
  const host = previewHost(app, target.pr)
  await deps.shell.run(["vercel", "alias", "set", url, host], { env })
  const stable = `https://${host}`
  await deps.smoke([stable], SMOKE_PATHS[app])
  return stable
}

async function comment(
  deps: DeployDeps,
  app: App,
  target: DeployTarget,
  url: string
) {
  if ("prod" in target) return
  const label = { api: "API", web: "Web", storybook: "Storybook" }[app]
  await deps.upsertPrComment(
    target.pr,
    `<!-- deploy-${app}-preview -->`,
    `**${label} preview:** ${url}\nCommit: ${deps.sha}`
  )
}

const API_RUNTIME = [
  "LOG_LEVEL",
  "OTEL_SAMPLING_RATE",
  "OTP_CHANNEL",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
  "EMAIL_FROM",
  "BETTER_AUTH_SECRET",
  "FIREBASE_ANDROID_APP_ID",
]

export async function deployApi(deps: DeployDeps, target: DeployTarget) {
  const base = { ...vercelEnv(deps, "api"), ...pick(deps, API_RUNTIME) }
  let database: { pooled: string; direct: string }
  let urls: Env
  if ("prod" in target) {
    database = {
      pooled: required(deps, "DATABASE_URL"),
      direct: required(deps, "DATABASE_MIGRATION_URL"),
    }
    urls = {
      BETTER_AUTH_URL: PRODUCTION_URLS.api,
      WEB_APP_URL: deps.env.get("WEB_APP_URL"),
      CORS_ORIGINS: deps.env.get("CORS_ORIGINS"),
    }
  } else {
    database = await deps.openNeonBranch(
      `pr-${target.pr}`,
      pick(deps, ["NEON_API_KEY", "NEON_PROJECT_ID"])
    )
    const webPreview = `https://${previewHost("web", target.pr)}`
    urls = {
      BETTER_AUTH_URL: `https://${previewHost("api", target.pr)}`,
      WEB_APP_URL: webPreview,
      CORS_ORIGINS: [deps.env.get("CORS_ORIGINS"), webPreview]
        .filter(Boolean)
        .join(","),
    }
  }

  deps.log("api: migrating the database")
  await deps.shell.run(["bun", "run", "--cwd", "packages/db", "db:migrate"], {
    env: { DATABASE_URL: database.direct },
  })
  deps.log("api: bundling")
  await deps.shell.run(["bun", "run", "--cwd", "apps/api", "build:vercel"])
  const url = await deployAndCheck(
    deps,
    "api",
    target,
    "apps/api/scripts/vercel-deploy.ts",
    {
      ...base,
      ...urls,
      DATABASE_URL: database.pooled,
      FIREBASE_SERVICE_ACCOUNT: deps.env.get("FIREBASE_API_SERVICE_ACCOUNT"),
      OTEL_SERVICE_VERSION: deps.sha,
    }
  )
  await comment(deps, "api", target, url)
  return url
}

export async function deployWeb(deps: DeployDeps, target: DeployTarget) {
  const apiUrl =
    "prod" in target
      ? PRODUCTION_URLS.api
      : `https://${previewHost("api", target.pr)}`
  const env: Env = {
    ...vercelEnv(deps, "web"),
    ...pick(deps, ["LOG_LEVEL", "OTEL_SAMPLING_RATE"]),
    NEXT_PUBLIC_API_URL: apiUrl,
    API_INTERNAL_URL: apiUrl,
    NEXT_PUBLIC_APP_URL:
      "prod" in target
        ? PRODUCTION_URLS.web
        : `https://${previewHost("web", target.pr)}`,
    OTEL_SERVICE_VERSION: deps.sha,
  }
  deps.log("web: building")
  await deps.shell.run(
    ["bun", "apps/web/scripts/vercel-build.ts", ...targetArgs(target)],
    { env }
  )
  const url = await deployAndCheck(
    deps,
    "web",
    target,
    "apps/web/scripts/vercel-deploy.ts",
    env
  )
  if (!("prod" in target)) await deps.waitForCors(apiUrl, url)
  await comment(deps, "web", target, url)
  return url
}

export async function deployStorybook(deps: DeployDeps, target: DeployTarget) {
  const env = vercelEnv(deps, "storybook")
  deps.log("storybook: building")
  await deps.shell.run(["bun", "run", "build"], { cwd: "apps/storybook" })
  await deps.shell.run([
    "bun",
    "run",
    "--cwd",
    "apps/storybook",
    "build:vercel",
  ])
  const url = await deployAndCheck(
    deps,
    "storybook",
    target,
    "apps/storybook/scripts/vercel-deploy.ts",
    env
  )
  await comment(deps, "storybook", target, url)
  return url
}

export async function cleanupPreviews(deps: DeployDeps, pr: string) {
  for (const app of APPS)
    await deps.shell.run(
      [
        "bun",
        "packages/deploy/src/cli/remove-preview.ts",
        "--pr",
        pr,
        "--host",
        previewHost(app, pr),
      ],
      { env: vercelEnv(deps, app) }
    )
  await deps.shell.run(
    ["bun", "apps/api/scripts/neon-preview-branch.ts", "close", `pr-${pr}`],
    {
      env: pick(deps, ["NEON_API_KEY", "NEON_PROJECT_ID"]),
    }
  )
}

export const DEPLOYERS: Record<
  App,
  (deps: DeployDeps, target: DeployTarget) => Promise<string>
> = {
  api: deployApi,
  web: deployWeb,
  storybook: deployStorybook,
}
