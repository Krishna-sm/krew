import { createApiEnv } from "@krew/env/api"
import { createDbEnv } from "@krew/env/db"
import { createInfraEnv } from "@krew/env/infra"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { z } from "zod"

const RUNTIME_KEYS = [
  "DATABASE_URL",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "WEB_APP_URL",
  "CORS_ORIGINS",
  "LOG_LEVEL",
  "OTEL_SERVICE_VERSION",
  "OTEL_SAMPLING_RATE",
] as const

const { values } = parseArgs({
  options: { prod: { type: "boolean" }, pr: { type: "string" } },
})
if (values.prod === Boolean(values.pr))
  throw new Error("vercel-deploy: pass exactly one of --prod or --pr <number>")

// Without both ids the CLI links (and may create) a project named after the cwd.
z.object({
  VERCEL_TOKEN: z.string().min(1),
  VERCEL_ORG_ID: z.string().min(1),
  VERCEL_PROJECT_ID: z.string().min(1),
}).parse(process.env)

const runtimeEnv: Record<string, string | undefined> = {
  ...Object.fromEntries(RUNTIME_KEYS.map((key) => [key, process.env[key]])),
  NODE_ENV: "production",
}
const secrets = {
  DATABASE_URL: createDbEnv(runtimeEnv).DATABASE_URL,
  BETTER_AUTH_SECRET: createApiEnv(runtimeEnv).BETTER_AUTH_SECRET,
}
createInfraEnv(runtimeEnv)

const root = join(import.meta.dir, "..")
const bundle = await Bun.file(
  join(root, ".vercel/output/functions/api.func/index.mjs")
).text()
const leaked = Object.entries(secrets)
  .filter(([, value]) => bundle.includes(value))
  .map(([key]) => key)
if (leaked.length > 0)
  throw new Error(
    `vercel-deploy: bundle contains the value of ${leaked.join(", ")}`
  )

const deploy = Bun.spawn(
  [
    "vercel",
    "deploy",
    "--prebuilt",
    "--format",
    "json",
    "--cwd",
    root,
    ...(values.prod ? ["--prod"] : ["--meta", `pr=${values.pr}`]),
    ...Object.entries(runtimeEnv).flatMap(([key, value]) => [
      "--env",
      `${key}=${value}`,
    ]),
  ],
  { stdout: "pipe", stderr: "inherit" }
)
const stdout = await new Response(deploy.stdout).text()
if ((await deploy.exited) !== 0)
  throw new Error(`vercel-deploy: vercel deploy exited ${deploy.exitCode}`)

const deployment = z.object({ url: z.url() })
// The CLI wraps its --format json output in { deployment } when it detects an AI agent.
const { url } = z
  .union([deployment, z.object({ deployment }).transform((r) => r.deployment)])
  .parse(JSON.parse(stdout))
console.log(url)
