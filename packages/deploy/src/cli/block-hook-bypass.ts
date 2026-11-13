import { text } from "node:stream/consumers"

import { z } from "zod"

import { findHookBypass } from "../hook-bypass"

const input = z
  .object({ tool_input: z.object({ command: z.string() }) })
  .safeParse(JSON.parse(await text(process.stdin)))

if (input.success) {
  const bypass = findHookBypass(input.data.tool_input.command)
  if (bypass) {
    console.error(
      `Blocked: ${bypass} skips the git hooks that run the local checks (docs/ci.md). Commit and push without it; if a hook fails, fix what it reports.`
    )
    process.exit(2)
  }
}
