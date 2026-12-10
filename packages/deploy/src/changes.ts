import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { z } from "zod"

export const APPS = {
  api: "@krew/api",
  web: "@krew/web",
  storybook: "@krew/storybook",
} as const
export type App = keyof typeof APPS

const PREVIEW_LABELS: Record<App, readonly string[]> = {
  api: ["Preview:api", "Preview:web"],
  web: ["Preview:web"],
  storybook: ["Preview:ui"],
}

const SHARED_PATHS = [
  "package.json",
  "bun.lock",
  "turbo.json",
  ".github/actions/",
  ".github/workflows/ci.yml",
  ".github/workflows/test.yml",
]

const EXTRA_PATHS: Record<App, readonly (string | RegExp)[]> = {
  api: [],
  web: [],
  storybook: [
    ".github/workflows/storybook.yml",
    "docs/brand/",
    /^apps\/web\/.*\.stories\.tsx$/,
    /^apps\/web\/features\/[^/]+\/components\//,
  ],
}

const PUSH_EVENTS = ["opened", "synchronize", "reopened", "ready_for_review"]

export type Workspace = { dir: string; deps: string[] }

export type Event =
  | { name: "push" }
  | {
      name: "pull_request"
      action: string
      label: string | null
      labels: string[]
      open: boolean
      draft: boolean
      sameRepo: boolean
    }

export type Target = "production" | "preview" | null

export type Plan = {
  verify: boolean
  code: boolean
  tests: boolean
  storybookTests: boolean
  deploy: Record<App, Target>
}

const rootManifest = z.object({
  workspaces: z.object({ packages: z.array(z.string()) }),
})

const workspaceManifest = z.object({
  name: z.string(),
  dependencies: z.record(z.string(), z.string()).optional(),
  devDependencies: z.record(z.string(), z.string()).optional(),
})

const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"))

export function readWorkspaces(root: string): Map<string, Workspace> {
  const { workspaces } = rootManifest.parse(
    readJson(join(root, "package.json"))
  )
  const found = new Map<string, Workspace>()
  for (const pattern of workspaces.packages) {
    const parent = pattern.replace(/\/\*$/, "")
    for (const name of readdirSync(join(root, parent))) {
      const manifest = join(root, parent, name, "package.json")
      if (!existsSync(manifest)) continue
      const pkg = workspaceManifest.parse(readJson(manifest))
      found.set(pkg.name, {
        dir: `${parent}/${name}`,
        deps: Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }),
      })
    }
  }
  return found
}

export function appPaths(
  workspaces: Map<string, Workspace>,
  app: App
): (string | RegExp)[] {
  const dirs = new Set<string>()
  const visit = (name: string) => {
    const workspace = workspaces.get(name)
    if (!workspace || dirs.has(workspace.dir)) return
    dirs.add(workspace.dir)
    workspace.deps.forEach(visit)
  }
  visit(APPS[app])
  if (dirs.size === 0) throw new Error(`changes: no workspace ${APPS[app]}`)
  return [
    ...[...dirs].sort().map((dir) => `${dir}/`),
    ...SHARED_PATHS,
    `.github/workflows/deploy-${app}.yml`,
    ...EXTRA_PATHS[app],
  ]
}

const matches = (file: string, paths: (string | RegExp)[]) =>
  paths.some((path) =>
    typeof path === "string"
      ? path.endsWith("/")
        ? file.startsWith(path)
        : file === path
      : path.test(file)
  )

const isDocs = (file: string) =>
  file.endsWith(".md")
    ? file !== "docs/components.md"
    : file.startsWith("docs/") && !file.startsWith("docs/brand/")

const isStorybookOnly = (file: string) =>
  file.startsWith("apps/storybook/") ||
  file.startsWith("docs/brand/") ||
  file.endsWith(".mdx") ||
  /\.stories\.[^.]+$/.test(file)

function target(app: App, event: Event, changed: boolean): Target {
  if (event.name === "push") return changed ? "production" : null
  const labels = PREVIEW_LABELS[app]
  const wanted =
    event.open &&
    !event.draft &&
    event.sameRepo &&
    labels.some((label) => event.labels.includes(label)) &&
    (event.action !== "labeled" ||
      (event.label !== null && labels.includes(event.label)))
  const needed =
    changed || (app === "api" && event.labels.includes("Preview:web"))
  return wanted && needed ? "preview" : null
}

export function plan(
  event: Event,
  changedFiles: string[],
  paths: Record<App, (string | RegExp)[]>
): Plan {
  const none: Plan = {
    verify: false,
    code: false,
    tests: false,
    storybookTests: false,
    deploy: { api: null, web: null, storybook: null },
  }
  if (event.name === "pull_request" && event.draft) return none

  const codeEvent = event.name === "push" || PUSH_EVENTS.includes(event.action)
  // A PR labeled Preview:* has the commit an earlier run verified, so it
  // verifies again only to deploy.
  const previewLabeled =
    event.name === "pull_request" &&
    event.action === "labeled" &&
    event.label?.startsWith("Preview:") === true
  if (!codeEvent && !previewLabeled) return none

  const codeFiles = changedFiles.filter((file) => !isDocs(file))
  const nonStorybookCodeFiles = codeFiles.filter(
    (file) => !isStorybookOnly(file)
  )
  const changed = (app: App) =>
    codeFiles.some((file) => matches(file, paths[app]))
  const deploy: Record<App, Target> = {
    api: target("api", event, changed("api")),
    web: target("web", event, changed("web")),
    storybook: target("storybook", event, changed("storybook")),
  }
  const deploying = Object.values(deploy).some((value) => value !== null)
  const verify = codeEvent || deploying
  return {
    verify,
    code: codeFiles.length > 0,
    tests: verify && nonStorybookCodeFiles.length > 0,
    storybookTests:
      changed("storybook") && (codeEvent || deploy.storybook !== null),
    deploy,
  }
}
