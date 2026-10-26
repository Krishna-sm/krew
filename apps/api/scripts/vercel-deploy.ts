import {
  assertNoSecrets,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  readVercelEnv,
} from "@krew/deploy"
import { createApiEnv } from "@krew/env/api"
import { createDbEnv } from "@krew/env/db"
import { createInfraEnv } from "@krew/env/infra"
import { join } from "node:path"
import { parseArgs } from "node:util"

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

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-api")

const runtimeEnv: Record<string, string | undefined> = {
  ...Object.fromEntries(RUNTIME_KEYS.map((key) => [key, process.env[key]])),
  NODE_ENV: "production",
}
const root = join(import.meta.dir, "..")
await assertNoSecrets(join(root, ".vercel/output"), {
  DATABASE_URL: createDbEnv(runtimeEnv).DATABASE_URL,
  BETTER_AUTH_SECRET: createApiEnv(runtimeEnv).BETTER_AUTH_SECRET,
  ...vercel,
})
createInfraEnv(runtimeEnv)

const url = await deployPrebuilt({
  cwd: root,
  target: values.prod ? { prod: true } : { pr: values.pr ?? "" },
  env: Object.fromEntries(
    Object.entries(runtimeEnv).filter(
      (entry): entry is [string, string] => entry[1] !== undefined
    )
  ),
})
console.log(url)
