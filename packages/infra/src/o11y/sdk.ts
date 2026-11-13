import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http"
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http"
import { resourceFromAttributes } from "@opentelemetry/resources"
import { BatchLogRecordProcessor } from "@opentelemetry/sdk-logs"
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics"
import { NodeSDK } from "@opentelemetry/sdk-node"
import {
  ParentBasedSampler,
  TraceIdRatioBasedSampler,
} from "@opentelemetry/sdk-trace"
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@opentelemetry/semantic-conventions"
import type pino from "pino"

import { createLogger } from "./logger"

export interface O11yOptions {
  serviceName: string
  serviceVersion: string
  otlpEndpoint: string | undefined
  samplingRate: number
  logLevel: pino.Level
  logDir?: string
}

export function startO11y(options: O11yOptions) {
  const logger = createLogger(
    options.serviceName,
    options.logLevel,
    options.logDir
  )
  if (!options.otlpEndpoint) {
    return { logger, shutdown: () => Promise.resolve() }
  }

  const sdk = new NodeSDK({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: options.serviceName,
      [ATTR_SERVICE_VERSION]: options.serviceVersion,
    }),
    sampler: new ParentBasedSampler({
      root: new TraceIdRatioBasedSampler(options.samplingRate),
    }),
    traceExporter: new OTLPTraceExporter({
      url: `${options.otlpEndpoint}/v1/traces`,
    }),
    logRecordProcessors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${options.otlpEndpoint}/v1/logs`,
        }),
      }),
    ],
    metricReaders: [
      new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({
          url: `${options.otlpEndpoint}/v1/metrics`,
        }),
        exportIntervalMillis: 15_000,
      }),
    ],
  })
  sdk.start()

  return { logger, shutdown: () => sdk.shutdown() }
}
