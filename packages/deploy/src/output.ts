import { lstat, readdir, readFile } from "node:fs/promises"
import { basename, join } from "node:path"

import { z } from "zod"

const functionConfigSchema = z.object({
  filePathMap: z.record(z.string(), z.string()).optional(),
})

// A Next.js function lists the files it ships in `filePathMap`, relative to the
// folder that holds `.vercel/output`, instead of copying them into the output.
// Entries include symlinks (bun's node_modules layout); their targets are
// listed on their own, so only regular files are read.
async function* deployedFiles(outputDir: string) {
  const projectRoot = join(outputDir, "../..")
  const shipped = new Set<string>()
  const entries = await readdir(outputDir, {
    recursive: true,
    withFileTypes: true,
  })
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const path = join(entry.parentPath, entry.name)
    const content = await readFile(path, "utf8")
    yield { path, content }
    if (basename(path) !== ".vc-config.json") continue
    const { filePathMap = {} } = functionConfigSchema.parse(JSON.parse(content))
    for (const source of Object.values(filePathMap))
      shipped.add(join(projectRoot, source))
  }
  for (const path of shipped)
    if ((await lstat(path)).isFile())
      yield { path, content: await readFile(path, "utf8") }
}

export async function assertNoSecrets(
  dir: string,
  secrets: Record<string, string>
) {
  const empty = Object.keys(secrets).filter((key) => secrets[key] === "")
  if (empty.length > 0)
    throw new Error(`assertNoSecrets: ${empty.join(", ")} is empty`)

  const leaks: string[] = []
  for await (const { path, content } of deployedFiles(dir))
    for (const [key, value] of Object.entries(secrets))
      if (content.includes(value)) leaks.push(`${key} in ${path}`)
  if (leaks.length > 0)
    throw new Error(`assertNoSecrets: found ${leaks.join("; ")}`)
}

export async function assertOutputMentions(
  dir: string,
  { present, absent }: { present: string; absent: string }
) {
  let found = false
  const forbidden: string[] = []
  for await (const { path, content } of deployedFiles(dir)) {
    found ||= content.includes(present)
    if (content.includes(absent)) forbidden.push(path)
  }
  if (!found)
    throw new Error(`assertOutputMentions: ${present} is in no file of ${dir}`)
  if (forbidden.length > 0)
    throw new Error(
      `assertOutputMentions: ${absent} found in ${forbidden.join("; ")}`
    )
}
