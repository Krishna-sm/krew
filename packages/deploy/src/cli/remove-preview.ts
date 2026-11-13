import { parseArgs } from "node:util"

import { z } from "zod"

import { createVercelApi, readVercelEnv, removePreview } from "../vercel"

const { values } = parseArgs({
  options: { pr: { type: "string" }, host: { type: "string" } },
})
const pr = z.string().regex(/^\d+$/).parse(values.pr)
const alias = z
  .string()
  .regex(/^[a-z0-9-]+-pr-\d+\.vercel\.app$/)
  .refine(
    (host) => host.endsWith(`-pr-${pr}.vercel.app`),
    "not this PR's alias"
  )
  .parse(values.host)

const env = readVercelEnv()
const removed = await removePreview(createVercelApi(env), env, { pr, alias })
for (const url of removed) console.log(`removed ${url}`)
console.log(`PR ${pr}: removed ${removed.length} deployment(s), ${alias} gone`)
