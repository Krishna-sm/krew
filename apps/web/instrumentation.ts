export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  const { createInfraEnv } = await import("@krew/env/infra")
  const { startO11y } = await import("@krew/infra")
  const infraEnv = createInfraEnv(process.env)
  startO11y({
    serviceName: "krew-web",
    serviceVersion: infraEnv.OTEL_SERVICE_VERSION,
    otlpEndpoint: infraEnv.OTEL_EXPORTER_OTLP_ENDPOINT,
    samplingRate: infraEnv.OTEL_SAMPLING_RATE,
    logLevel: infraEnv.LOG_LEVEL,
    logDir: infraEnv.LOG_DIR,
  })
}
