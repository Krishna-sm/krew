import { join } from "node:path"

import {
  assertNoSecrets,
  assertOutputMentions,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  parseDeployTarget,
  readVercelEnv,
} from "@krew/deploy"

import { webDeployEnv } from "./deploy-env"

const target = parseDeployTarget()

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-web")

const { runtime, hosts } = webDeployEnv(process.env, target)
const root = join(import.meta.dirname, "../../..")
const output = join(root, ".vercel/output")
await assertOutputMentions(output, hosts)
await assertNoSecrets(output, vercel)

console.log(await deployPrebuilt({ cwd: root, target, env: runtime }))
