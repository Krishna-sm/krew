import path from "node:path"
import { fileURLToPath } from "node:url"

declare const Bun: {
  serve: (options: {
    port: number
    fetch: (req: Request) => Promise<Response> | Response
  }) => { port: number }
  build: (options: {
    entrypoints: string[]
    target: string
    minify?: boolean
  }) => Promise<{
    success: boolean
    logs: Array<{ message: string }>
    outputs: Array<{ text: () => Promise<string> }>
  }>
}

const currentFilePath = fileURLToPath(import.meta.url)
const currentDirPath = path.dirname(currentFilePath)
const fixturePath = path.join(currentDirPath, "test-fixture.tsx")

const port = Number(process.env.PORT) || 3456

const server = Bun.serve({
  port,
  async fetch(req: Request) {
    const url = new URL(req.url)

    if (url.pathname === "/bundle.js") {
      const build = await Bun.build({
        entrypoints: [fixturePath],
        target: "browser",
        minify: false,
      })

      if (!build.success) {
        return new Response(build.logs.map((l) => l.message).join("\n"), {
          status: 500,
          headers: { "Content-Type": "text/plain" },
        })
      }

      const output = await build.outputs[0]?.text()
      return new Response(output ?? "", {
        headers: { "Content-Type": "application/javascript" },
      })
    }

    if (url.pathname === "/") {
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>LocalsProvider E2E</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/bundle.js"></script>
</body>
</html>`
      return new Response(html, {
        headers: { "Content-Type": "text/html" },
      })
    }

    return new Response("Not Found", { status: 404 })
  },
})

console.log(`[E2E Server] Running at http://localhost:${server.port}`)
