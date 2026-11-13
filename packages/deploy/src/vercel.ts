import { spawn } from "node:child_process"
import { parseArgs } from "node:util"

import { z } from "zod"

const vercelEnvSchema = z.object({
  VERCEL_TOKEN: z.string().min(1),
  VERCEL_ORG_ID: z.string().min(1),
  VERCEL_PROJECT_ID: z.string().min(1),
})

export type VercelEnv = z.infer<typeof vercelEnvSchema>

// Without both ids the CLI links (and may create) a project named after the cwd,
// and deploys it to production (krew#43).
export function readVercelEnv(env: NodeJS.ProcessEnv = process.env): VercelEnv {
  const parsed = vercelEnvSchema.safeParse(env)
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join("."))
    throw new Error(`vercel: missing ${missing.join(", ")}`)
  }
  return parsed.data
}

export type VercelApi = (
  method: string,
  path: string,
  query?: Record<string, string>
) => Promise<Response>

export function createVercelApi(
  { VERCEL_TOKEN, VERCEL_ORG_ID }: VercelEnv,
  fetchImpl: typeof fetch = fetch
): VercelApi {
  return (method, path, query = {}) =>
    fetchImpl(
      `https://api.vercel.com${path}?${new URLSearchParams({ teamId: VERCEL_ORG_ID, ...query })}`,
      { method, headers: { authorization: `Bearer ${VERCEL_TOKEN}` } }
    )
}

async function expectOk(res: Response, what: string) {
  if (!res.ok)
    throw new Error(`vercel ${what} -> ${res.status} ${await res.text()}`)
  return res
}

// VERCEL_PROJECT_ID differs per workflow; one mis-wired secret would deploy one
// app over another's production.
export async function assertProjectName(
  api: VercelApi,
  { VERCEL_PROJECT_ID }: VercelEnv,
  expected: string
) {
  const res = await expectOk(
    await api("GET", `/v9/projects/${VERCEL_PROJECT_ID}`),
    `GET project ${VERCEL_PROJECT_ID}`
  )
  const { name } = z.object({ name: z.string() }).parse(await res.json())
  if (name !== expected)
    throw new Error(
      `vercel: VERCEL_PROJECT_ID is project "${name}", expected "${expected}"`
    )
}

const deploymentSchema = z.object({ url: z.url() })

// The CLI wraps its --format json output in { deployment } when it detects an
// AI agent, and prints it bare in CI (krew#43).
export function parseDeployOutput(stdout: string): string {
  return z
    .union([
      deploymentSchema,
      z.object({ deployment: deploymentSchema }).transform((r) => r.deployment),
    ])
    .parse(JSON.parse(stdout)).url
}

export type DeployTarget = { prod: true } | { pr: string }

export function parseDeployTarget(
  args: string[] = process.argv.slice(2)
): DeployTarget {
  const { values } = parseArgs({
    args,
    options: { prod: { type: "boolean" }, pr: { type: "string" } },
  })
  if (values.prod && values.pr === undefined) return { prod: true }
  if (values.pr && !values.prod) return { pr: values.pr }
  throw new Error("deploy target: pass exactly one of --prod or --pr <number>")
}

// `deploy --prebuilt` refuses output built for another target, so build and
// deploy must both pass --prod for production (#152).
export function buildArgs(target: DeployTarget): string[] {
  return ["build", ...("prod" in target ? ["--prod"] : [])]
}

export function deployArgs(
  cwd: string,
  target: DeployTarget,
  env: Record<string, string> = {}
): string[] {
  return [
    "deploy",
    "--prebuilt",
    "--format",
    "json",
    "--cwd",
    cwd,
    ...("prod" in target ? ["--prod"] : ["--meta", `pr=${target.pr}`]),
    ...Object.entries(env).flatMap(([key, value]) => [
      "--env",
      `${key}=${value}`,
    ]),
  ]
}

export type RunVercel = (args: string[]) => Promise<string>

export const runVercel: RunVercel = (args) =>
  new Promise((resolve, reject) => {
    const child = spawn("vercel", args, {
      stdio: ["ignore", "pipe", "inherit"],
    })
    let stdout = ""
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk))
    child.on("error", reject)
    child.on("close", (code) =>
      code === 0
        ? resolve(stdout)
        : reject(new Error(`vercel ${args[0]} exited ${code}`))
    )
  })

export async function deployPrebuilt(
  options: { cwd: string; target: DeployTarget; env?: Record<string, string> },
  run: RunVercel = runVercel
): Promise<string> {
  return parseDeployOutput(
    await run(deployArgs(options.cwd, options.target, options.env))
  )
}

const deploymentsPage = z.object({
  deployments: z.array(
    z.object({
      uid: z.string(),
      url: z.string(),
      target: z.string().nullish(),
      meta: z.record(z.string(), z.string()).nullish(),
    })
  ),
  pagination: z.object({ next: z.number().nullable() }),
})

type Deployment = z.infer<typeof deploymentsPage>["deployments"][number]

// `vercel list --meta` ignores its filter and returned production (krew#43), so
// filter client-side and never touch a production deployment.
export function previewsOf(deployments: Deployment[], pr: string) {
  return deployments.filter(
    (deployment) =>
      deployment.meta?.pr === pr && deployment.target !== "production"
  )
}

export async function removePreview(
  api: VercelApi,
  { VERCEL_PROJECT_ID }: VercelEnv,
  { pr, alias }: { pr: string; alias: string }
): Promise<string[]> {
  const previews: Deployment[] = []
  for (let until: number | null | undefined; until !== null;) {
    const res = await expectOk(
      await api("GET", "/v6/deployments", {
        projectId: VERCEL_PROJECT_ID,
        limit: "100",
        ...(until ? { until: String(until) } : {}),
      }),
      "GET /v6/deployments"
    )
    const { deployments, pagination } = deploymentsPage.parse(await res.json())
    previews.push(...previewsOf(deployments, pr))
    until = pagination.next
  }

  const aliasRes = await api("DELETE", `/v2/aliases/${alias}`)
  if (!aliasRes.ok && aliasRes.status !== 404)
    await expectOk(aliasRes, `DELETE alias ${alias}`)

  for (const { uid, url } of previews)
    await expectOk(
      await api("DELETE", `/v13/deployments/${uid}`),
      `DELETE deployment ${url}`
    )
  return previews.map(({ url }) => url)
}
