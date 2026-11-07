import { setTimeout as sleep } from "node:timers/promises"

export interface SmokeOptions {
  attempts?: number
  delayMs?: number
  fetchImpl?: typeof fetch
  log?: (line: string) => void
}

export async function waitForCors(
  apiUrl: string,
  origin: string,
  {
    attempts = 60,
    delayMs = 10_000,
    fetchImpl = fetch,
    log = console.log,
  }: SmokeOptions = {}
) {
  let allowed: string | null = null
  for (let attempt = 1; attempt <= attempts; attempt++) {
    if (attempt > 1) await sleep(delayMs)
    allowed = await fetchImpl(new URL("/health", apiUrl), {
      headers: { origin },
    }).then(
      (res) => res.headers.get("access-control-allow-origin"),
      () => null
    )
    if (allowed === origin) {
      log(`cors: ${apiUrl} allows ${origin}`)
      return
    }
  }
  throw new Error(
    `cors: ${apiUrl}/health never allowed ${origin} (last: ${allowed ?? "none"})`
  )
}

// An alias can 404 for a while after `alias set` (krew#43), so retry each URL.
export async function smoke(
  bases: string[],
  paths: string[],
  {
    attempts = 30,
    delayMs = 5_000,
    fetchImpl = fetch,
    log = console.log,
  }: SmokeOptions = {}
) {
  for (const base of bases)
    for (const path of paths) {
      const url = new URL(path, base)
      let status = ""
      for (
        let attempt = 1;
        attempt <= attempts && status !== "200";
        attempt++
      ) {
        if (attempt > 1) await sleep(delayMs)
        status = await fetchImpl(url, { redirect: "manual" }).then(
          (res) => String(res.status),
          (err: unknown) => String(err)
        )
      }
      if (status !== "200")
        throw new Error(`smoke: ${url} never returned 200, last: ${status}`)
      log(`smoke: ${url} 200`)
    }
}
