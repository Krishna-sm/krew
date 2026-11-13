import { writeFile } from "node:fs/promises"
import { parseArgs } from "node:util"

import { z } from "zod"

const DATABASE = "neondb"
const ROLE = "neondb_owner"

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { "env-out": { type: "string" } },
})
const [action, name] = positionals
const envOut = values["env-out"]
if ((action !== "open" && action !== "close") || !name)
  throw new Error(
    "neon-preview-branch: usage: open <branch-name> --env-out <file> | close <branch-name>"
  )

const { NEON_API_KEY, NEON_PROJECT_ID } = z
  .object({
    NEON_API_KEY: z.string().min(1),
    NEON_PROJECT_ID: z.string().min(1),
  })
  .parse(process.env)

const neon = async (method: string, path: string, body?: unknown) => {
  const res = await fetch(
    `https://console.neon.tech/api/v2/projects/${NEON_PROJECT_ID}${path}`,
    {
      method,
      headers: {
        authorization: `Bearer ${NEON_API_KEY}`,
        "content-type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }
  )
  if (!res.ok)
    throw new Error(
      `neon ${method} ${path} -> ${res.status} ${await res.text()}`
    )
  return res.json()
}

const branchSchema = z.object({ id: z.string(), name: z.string() })

const findBranch = async () => {
  const { branches } = z
    .object({ branches: z.array(branchSchema) })
    .parse(await neon("GET", `/branches?search=${encodeURIComponent(name)}`))
  return branches.find((branch) => branch.name === name)
}

const connectionUri = async (branchId: string, pooled: boolean) => {
  const query = new URLSearchParams({
    branch_id: branchId,
    database_name: DATABASE,
    role_name: ROLE,
    pooled: String(pooled),
  })
  const { uri } = z
    .object({ uri: z.string() })
    .parse(await neon("GET", `/connection_uri?${query}`))
  return uri
}

if (action === "close") {
  const branch = await findBranch()
  if (branch) await neon("DELETE", `/branches/${branch.id}`)
  console.log(branch ? `deleted neon branch ${name}` : `no neon branch ${name}`)
} else {
  if (!envOut)
    throw new Error("neon-preview-branch: open needs --env-out <file>")
  const branch =
    (await findBranch()) ??
    z.object({ branch: branchSchema }).parse(
      await neon("POST", "/branches", {
        branch: { name },
        endpoints: [{ type: "read_write" }],
      })
    ).branch

  const pooled = await connectionUri(branch.id, true)
  const direct = await connectionUri(branch.id, false)
  await writeFile(
    envOut,
    `DATABASE_URL=${pooled}\nDATABASE_MIGRATION_URL=${direct}\n`,
    { mode: 0o600 }
  )
  console.log(`neon branch ${name} ready`)
}
