import {
  assertNoSecrets,
  assertProjectName,
  createVercelApi,
  deployPrebuilt,
  readVercelEnv,
} from "@krew/deploy"
import { join } from "node:path"
import { parseArgs } from "node:util"

const { values } = parseArgs({
  options: { prod: { type: "boolean" }, pr: { type: "string" } },
})
if (values.prod === Boolean(values.pr))
  throw new Error("vercel-deploy: pass exactly one of --prod or --pr <number>")

const vercel = readVercelEnv()
await assertProjectName(createVercelApi(vercel), vercel, "krew-storybook")

const root = join(import.meta.dirname, "..")
await assertNoSecrets(join(root, ".vercel/output"), vercel)

console.log(
  await deployPrebuilt({
    cwd: root,
    target: values.prod ? { prod: true } : { pr: values.pr ?? "" },
  })
)
