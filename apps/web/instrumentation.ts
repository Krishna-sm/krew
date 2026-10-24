export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initO11y } = await import("@krew/infra")
    initO11y({
      serviceName: process.env.OTEL_SERVICE_NAME ?? "krew-web",
    })
  }
}
