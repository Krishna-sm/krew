import { join } from "node:path"

import {
  assertNoSecrets,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  parseDeployTarget,
  readVercelEnv,
} from "@krew/deploy"
import { createApiEnv } from "@krew/env/api"
import { createDbEnv } from "@krew/env/db"
import { createInfraEnv } from "@krew/env/infra"

const RUNTIME_KEYS = [
  "DATABASE_URL",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "WEB_APP_URL",
  "CORS_ORIGINS",
  "LOG_LEVEL",
  "OTEL_SERVICE_VERSION",
  "OTEL_SAMPLING_RATE",
  "OTP_CHANNEL",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
  "EMAIL_FROM",
  "FIREBASE_SERVICE_ACCOUNT",
  "FIREBASE_ANDROID_APP_ID",
] as const

const target = parseDeployTarget()

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-api")

const runtimeEnv: Record<string, string | undefined> = {
  ...Object.fromEntries(RUNTIME_KEYS.map((key) => [key, process.env[key]])),
  NODE_ENV: "production",
}
const root = join(import.meta.dir, "..")
const apiEnv = createApiEnv(runtimeEnv)
await assertNoSecrets(join(root, ".vercel/output"), {
  DATABASE_URL: createDbEnv(runtimeEnv).DATABASE_URL,
  BETTER_AUTH_SECRET: apiEnv.BETTER_AUTH_SECRET,
  SMTP_PASS: apiEnv.SMTP_PASS,
  ...(apiEnv.FIREBASE_SERVICE_ACCOUNT && {
    FIREBASE_PRIVATE_KEY: apiEnv.FIREBASE_SERVICE_ACCOUNT.privateKey,
  }),
  ...vercel,
})
createInfraEnv(runtimeEnv)

const url = await deployPrebuilt({
  cwd: root,
  target,
  env: Object.fromEntries(
    Object.entries(runtimeEnv).filter((entry): entry is [string, string] =>
      Boolean(entry[1])
    )
  ),
})
console.log(url)
