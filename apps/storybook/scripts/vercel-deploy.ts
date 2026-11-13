import { join } from "node:path"

import {
  assertNoSecrets,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  parseDeployTarget,
  readVercelEnv,
} from "@krew/deploy"

const target = parseDeployTarget()

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-storybook")

const root = join(import.meta.dirname, "..")
await assertNoSecrets(join(root, ".vercel/output"), vercel)

console.log(
  await deployPrebuilt({
    cwd: root,
    target,
  })
)
