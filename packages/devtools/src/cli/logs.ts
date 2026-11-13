import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  watchFile,
} from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"

import { z } from "zod"

import {
  formatRecord,
  LEVEL_NAMES,
  matchesFilter,
  parseLogLine,
  type LogRecord,
} from "../logs"

const { values } = parseArgs({
  options: {
    service: { type: "string", short: "s" },
    level: { type: "string", short: "l", default: "trace" },
    grep: { type: "string", short: "g" },
    lines: { type: "string", short: "n", default: "100" },
    follow: { type: "boolean", short: "f", default: false },
    json: { type: "boolean", default: false },
  },
})

const logDir = z
  .string({
    error:
      "LOG_DIR is not set in .env; add LOG_DIR=${PWD}/.logs and restart `bun run dev`",
  })
  .parse(process.env.LOG_DIR)
const filter = {
  minLevel: z.enum(LEVEL_NAMES).parse(values.level),
  grep: values.grep,
}
const limit = z.coerce.number().int().positive().parse(values.lines)
const service = z.enum(["api", "web"]).optional().parse(values.service)

if (!existsSync(logDir)) {
  throw new Error(
    `${logDir} does not exist yet; start the app with \`bun run dev\` so it writes logs there`
  )
}

const files = readdirSync(logDir)
  .filter((name) => name.endsWith(".ndjson"))
  .filter((name) => !service || name === `krew-${service}.ndjson`)
  .map((name) => join(logDir, name))
if (files.length === 0) {
  throw new Error(
    `no ${service ? `krew-${service}.ndjson` : "*.ndjson"} in ${logDir}; start the app with \`bun run dev\``
  )
}

const print = (record: LogRecord) =>
  console.log(values.json ? record.line : formatRecord(record))

const matching = (text: string) =>
  text
    .split("\n")
    .map(parseLogLine)
    .filter(
      (record): record is LogRecord => !!record && matchesFilter(record, filter)
    )

files
  .flatMap((file) => matching(readFileSync(file, "utf8")))
  .sort((a, b) => a.time - b.time)
  .slice(-limit)
  .forEach(print)

if (values.follow) {
  for (const file of files) {
    let offset = statSync(file).size
    watchFile(file, { interval: 300 }, ({ size }) => {
      if (size < offset) offset = 0
      const added = readFileSync(file).subarray(offset, size).toString("utf8")
      offset = size
      matching(added).forEach(print)
    })
  }
}
