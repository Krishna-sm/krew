import type { DeployTarget } from "@krew/deploy"
import { createInfraEnv } from "@krew/env/infra"
import { createWebEnv } from "@krew/env/web"

const PRODUCTION_API_HOST = "krew-api.vercel.app"
const PREVIEW_API_PREFIX = "krew-api-pr-"

const previewApiHost = (pr: string) => `${PREVIEW_API_PREFIX}${pr}.vercel.app`

const RUNTIME_KEYS = [
  "API_INTERNAL_URL",
  "LOG_LEVEL",
  "OTEL_SAMPLING_RATE",
  "OTEL_SERVICE_VERSION",
] as const

// A web preview talks only to its own PR's API preview, and production only to
// the production API (#44).
export function webDeployEnv(
  env: Record<string, string | undefined>,
  target: DeployTarget
) {
  const web = createWebEnv({
    API_INTERNAL_URL: env.API_INTERNAL_URL,
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_IMAGE_HOST: env.NEXT_PUBLIC_IMAGE_HOST,
  })
  const apiHost =
    "prod" in target ? PRODUCTION_API_HOST : previewApiHost(target.pr)
  for (const key of ["NEXT_PUBLIC_API_URL", "API_INTERNAL_URL"] as const)
    if (new URL(web[key]).host !== apiHost)
      throw new Error(
        `webDeployEnv: ${key} is ${web[key]}, expected https://${apiHost}`
      )

  const runtime: Record<string, string> = { NODE_ENV: "production" }
  for (const key of RUNTIME_KEYS) {
    const value = env[key]
    if (value !== undefined) runtime[key] = value
  }
  createInfraEnv(runtime)

  return {
    runtime,
    hosts: {
      present: apiHost,
      absent: "prod" in target ? PREVIEW_API_PREFIX : PRODUCTION_API_HOST,
    },
  }
}
