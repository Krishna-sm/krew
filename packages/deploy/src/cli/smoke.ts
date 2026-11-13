import { parseArgs } from "node:util"

import { z } from "zod"

import { smoke } from "../smoke"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { path: { type: "string", multiple: true } },
})
await smoke(
  z.array(z.url()).min(1).parse(positionals),
  z.array(z.string().startsWith("/")).min(1).parse(values.path)
)
