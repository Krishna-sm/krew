import { spawnSync } from "node:child_process"
import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"

import { buildArgs, parseDeployTarget, readVercelEnv } from "@krew/deploy"
import { createWebEnv } from "@krew/env/web"

const target = parseDeployTarget()
const { VERCEL_ORG_ID, VERCEL_PROJECT_ID } = readVercelEnv()
createWebEnv({
  API_INTERNAL_URL: process.env.API_INTERNAL_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_IMAGE_HOST: process.env.NEXT_PUBLIC_IMAGE_HOST,
})

// Project settings live here, not in the Vercel dashboard, so `vercel pull` is
// never needed and the build reads no env from Vercel (#44). `filePathMap` in the
// output is relative to this root, so the deploy runs from it too.
const root = join(import.meta.dirname, "../../..")
await mkdir(join(root, ".vercel"), { recursive: true })
await writeFile(
  join(root, ".vercel/project.json"),
  JSON.stringify({
    projectId: VERCEL_PROJECT_ID,
    orgId: VERCEL_ORG_ID,
    settings: {
      framework: "nextjs",
      rootDirectory: "apps/web",
      installCommand: "true",
      buildCommand: "bun run build",
      outputDirectory: null,
      devCommand: null,
      nodeVersion: "22.x",
    },
  })
)

const build = spawnSync("vercel", buildArgs(target), {
  cwd: root,
  stdio: ["ignore", "inherit", "inherit"],
  env: {
    ...process.env,
    VERCEL_TOKEN: undefined,
    NEXT_TELEMETRY_DISABLED: "1",
  },
})
if (build.status !== 0)
  throw new Error(`vercel-build: vercel build exited ${build.status}`)
