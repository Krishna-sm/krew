import { join } from "node:path"

import { logs, SeverityNumber } from "@opentelemetry/api"
import pino from "pino"
import { z } from "zod"

const SEVERITY: Record<number, SeverityNumber> = {
  10: SeverityNumber.TRACE,
  20: SeverityNumber.DEBUG,
  30: SeverityNumber.INFO,
  40: SeverityNumber.WARN,
  50: SeverityNumber.ERROR,
  60: SeverityNumber.FATAL,
}

const pinoLine = z.looseObject({
  level: z.number(),
  time: z.number(),
  msg: z.string().optional(),
})

const attributesOf = z.record(z.string(), z.json())

const otelDestination = (serviceName: string): pino.DestinationStream => ({
  write(line: string) {
    const parsed = JSON.parse(line)
    const { level, time, msg } = pinoLine.parse(parsed)
    const {
      level: _level,
      time: _time,
      msg: _msg,
      pid: _pid,
      hostname: _hostname,
      ...attributes
    } = attributesOf.parse(parsed)
    logs.getLogger(serviceName).emit({
      timestamp: time,
      severityNumber: SEVERITY[level] ?? SeverityNumber.UNSPECIFIED,
      severityText: pino.levels.labels[level]?.toUpperCase(),
      body: msg,
      attributes,
    })
  },
})

export const createLogger = (
  serviceName: string,
  level: pino.Level,
  logDir?: string
) =>
  pino(
    { level, base: { service: serviceName } },
    pino.multistream([
      { level, stream: pino.destination(1) },
      { level, stream: otelDestination(serviceName) },
      ...(logDir
        ? [
            {
              level,
              stream: pino.destination({
                dest: join(logDir, `${serviceName}.ndjson`),
                mkdir: true,
                append: true,
                sync: true,
              }),
            },
          ]
        : []),
    ])
  )

export type Logger = ReturnType<typeof createLogger>
