import { parseArgs } from "node:util"
import { z } from "zod"

const { positionals } = parseArgs({ allowPositionals: true })
const urls = z.array(z.url()).min(1).parse(positionals)

const ATTEMPTS = 30
const DELAY_MS = 5_000

for (const base of urls) {
  const url = new URL("/health", base)
  let status = ""
  for (let attempt = 1; attempt <= ATTEMPTS && status !== "200"; attempt++) {
    if (attempt > 1) await Bun.sleep(DELAY_MS)
    status = await fetch(url).then(
      (res) => String(res.status),
      (err: unknown) => String(err)
    )
  }
  if (status !== "200")
    throw new Error(`smoke-health: ${url} never returned 200, last: ${status}`)
  console.log(`smoke-health: ${url} 200`)
}
