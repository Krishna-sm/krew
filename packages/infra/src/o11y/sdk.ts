import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http"
import { Resource } from "@opentelemetry/resources"
import { NodeSDK } from "@opentelemetry/sdk-node"
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@opentelemetry/semantic-conventions"

let sdk: NodeSDK | undefined

export interface O11yOptions {
  serviceName?: string
  serviceVersion?: string
  otlpEndpoint?: string
  samplingRate?: number
}

export function initO11y(options: O11yOptions = {}): NodeSDK {
  if (sdk) return sdk

  const serviceName =
    options.serviceName ?? process.env.OTEL_SERVICE_NAME ?? "krew"
  const serviceVersion =
    options.serviceVersion ?? process.env.OTEL_SERVICE_VERSION ?? "0.0.1"
  const otlpEndpoint =
    options.otlpEndpoint ??
    process.env.OTEL_EXPORTER_OTLP_ENDPOINT ??
    "http://localhost:4318"

  sdk = new NodeSDK({
    resource: new Resource({
      [ATTR_SERVICE_NAME]: serviceName,
      [ATTR_SERVICE_VERSION]: serviceVersion,
    }),
    traceExporter: new OTLPTraceExporter({
      url: `${otlpEndpoint}/v1/traces`,
    }),
  })

  sdk.start()

  process.on("beforeExit", () => {
    sdk?.shutdown().catch((err: unknown) => {
      console.error("[o11y] OpenTelemetry SDK shutdown failed", err)
    })
  })

  return sdk
}

export async function shutdownO11y(): Promise<void> {
  if (!sdk) return
  await sdk.shutdown()
  sdk = undefined
}
