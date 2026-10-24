import { trace, type Tracer } from "@opentelemetry/api"

export function getTracer(serviceName: string = "krew"): Tracer {
  return trace.getTracer(serviceName)
}
