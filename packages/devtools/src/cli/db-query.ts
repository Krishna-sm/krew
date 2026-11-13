import { parseArgs } from "node:util"

import { z } from "zod"

import { openDatabase } from "../database"
import { confirmProd, parseTarget, resolveTargetUrl } from "../target"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    target: { type: "string", short: "t" },
    yes: { type: "boolean", short: "y", default: false },
    json: { type: "boolean", default: false },
  },
})

const query = z
  .string({
    error: 'pass one SQL statement: bun run db:query "select * from role"',
  })
  .parse(positionals.join(" ") || undefined)
const target = parseTarget(values.target)
const { url, label } = resolveTargetUrl(target, process.env)
await confirmProd(target, label, values.yes)

const db = openDatabase(url)
try {
  const rows = await db.readOnlyQuery(query)
  if (values.json) console.log(JSON.stringify(rows, null, 2))
  else console.table(rows)
  console.error(`${rows.length} row(s) from ${label}, read-only`)
} finally {
  await db.close()
}
