import pino from "pino"

let rootLogger: pino.Logger

export function initLogger(options: { level?: string } = {}): pino.Logger {
  const level = options.level ?? process.env.LOG_LEVEL ?? "info"
  rootLogger = pino({
    level,
  })
  return rootLogger
}

export function getLogger(service?: string): pino.Logger {
  if (!rootLogger) {
    rootLogger = initLogger()
  }
  return service ? rootLogger.child({ service }) : rootLogger
}
