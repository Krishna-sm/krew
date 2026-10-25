import { parseArgs } from "node:util"
import { z } from "zod"

const { values } = parseArgs({ options: { pr: { type: "string" } } })
const pr = z.string().regex(/^\d+$/).parse(values.pr)

const { VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID } = z
  .object({
    VERCEL_TOKEN: z.string().min(1),
    VERCEL_ORG_ID: z.string().min(1),
    VERCEL_PROJECT_ID: z.string().min(1),
  })
  .parse(process.env)

const vercel = (method: string, path: string, query = {}) =>
  fetch(
    `https://api.vercel.com${path}?${new URLSearchParams({ teamId: VERCEL_ORG_ID, ...query })}`,
    { method, headers: { authorization: `Bearer ${VERCEL_TOKEN}` } }
  )

const page = z.object({
  deployments: z.array(
    z.object({
      uid: z.string(),
      url: z.string(),
      target: z.string().nullish(),
      meta: z.record(z.string(), z.string()).nullish(),
    })
  ),
  pagination: z.object({ next: z.number().nullable() }),
})

const previews: { uid: string; url: string }[] = []
for (let until: number | null | undefined; until !== null;) {
  const res = await vercel("GET", "/v6/deployments", {
    projectId: VERCEL_PROJECT_ID,
    limit: "100",
    ...(until ? { until: String(until) } : {}),
  })
  if (!res.ok)
    throw new Error(
      `vercel GET /v6/deployments -> ${res.status} ${await res.text()}`
    )
  const { deployments, pagination } = page.parse(await res.json())
  previews.push(
    ...deployments.filter(
      (deployment) =>
        deployment.meta?.pr === pr && deployment.target !== "production"
    )
  )
  until = pagination.next
}

const alias = `krew-api-pr-${pr}.vercel.app`
const aliasRes = await vercel("DELETE", `/v2/aliases/${alias}`)
if (!aliasRes.ok && aliasRes.status !== 404)
  throw new Error(
    `vercel DELETE alias ${alias} -> ${aliasRes.status} ${await aliasRes.text()}`
  )

for (const { uid, url } of previews) {
  const res = await vercel("DELETE", `/v13/deployments/${uid}`)
  if (!res.ok)
    throw new Error(
      `vercel DELETE deployment ${url} -> ${res.status} ${await res.text()}`
    )
  console.log(`removed ${url}`)
}
console.log(`PR ${pr}: removed ${previews.length} deployment(s), ${alias} gone`)
