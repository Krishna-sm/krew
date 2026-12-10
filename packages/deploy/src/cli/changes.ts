import { execFileSync } from "node:child_process"
import { appendFileSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { z } from "zod"

import {
  appPaths,
  plan,
  readWorkspaces,
  type App,
  type Event,
} from "../changes"

const githubEnv = z.object({
  GITHUB_EVENT_NAME: z.enum(["push", "pull_request"]),
  GITHUB_EVENT_PATH: z.string().min(1),
  GITHUB_OUTPUT: z.string().min(1),
  GITHUB_REPOSITORY: z.string().min(1),
})

const pushPayload = z.object({ before: z.string() })

const pullRequestPayload = z.object({
  action: z.string(),
  label: z.object({ name: z.string() }).optional(),
  pull_request: z.object({
    state: z.string(),
    draft: z.boolean(),
    base: z.object({ sha: z.string() }),
    head: z.object({ repo: z.object({ full_name: z.string() }).nullable() }),
    labels: z.array(z.object({ name: z.string() })),
  }),
})

const env = githubEnv.parse(process.env)
const payload: unknown = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"))

let event: Event
let base: string
if (env.GITHUB_EVENT_NAME === "push") {
  event = { name: "push" }
  base = pushPayload.parse(payload).before
} else {
  const { action, label, pull_request: pr } = pullRequestPayload.parse(payload)
  event = {
    name: "pull_request",
    action,
    label: label?.name ?? null,
    labels: pr.labels.map(({ name }) => name),
    open: pr.state === "open",
    draft: pr.draft,
    sameRepo: pr.head.repo?.full_name === env.GITHUB_REPOSITORY,
  }
  base = pr.base.sha
}

const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean)

// A push that creates the branch has no previous commit to diff against.
const changedFiles = /^0+$/.test(base)
  ? git("ls-files")
  : git("diff", "--name-only", "--no-renames", base, "HEAD")

const root = join(import.meta.dirname, "../../../..")
const workspaces = readWorkspaces(root)
const result = plan(event, changedFiles, {
  api: appPaths(workspaces, "api"),
  web: appPaths(workspaces, "web"),
  storybook: appPaths(workspaces, "storybook"),
})
const apps: App[] = ["api", "web", "storybook"]

console.log(
  JSON.stringify(
    { base, changedFiles: changedFiles.length, ...result },
    null,
    2
  )
)
appendFileSync(
  env.GITHUB_OUTPUT,
  [
    `verify=${result.verify}`,
    `code=${result.code}`,
    `tests=${result.tests}`,
    `storybook-tests=${result.storybookTests}`,
    ...apps.map((app) => `${app}=${result.deploy[app] ?? ""}`),
    "",
  ].join("\n")
)
