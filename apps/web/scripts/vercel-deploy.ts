import {
  assertNoSecrets,
  assertOutputMentions,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  readVercelEnv,
  type DeployTarget,
} from "@krew/deploy"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { webDeployEnv } from "./deploy-env"

const { values } = parseArgs({
  options: { prod: { type: "boolean" }, pr: { type: "string" } },
})
if (values.prod === Boolean(values.pr))
  throw new Error("vercel-deploy: pass exactly one of --prod or --pr <number>")
const target: DeployTarget = values.prod
  ? { prod: true }
  : { pr: values.pr ?? "" }

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-web")

const { runtime, hosts } = webDeployEnv(process.env, target)
const root = join(import.meta.dirname, "../../..")
const output = join(root, ".vercel/output")
await assertOutputMentions(output, hosts)
await assertNoSecrets(output, vercel)

console.log(await deployPrebuilt({ cwd: root, target, env: runtime }))
