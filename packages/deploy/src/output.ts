import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"

export async function assertNoSecrets(
  dir: string,
  secrets: Record<string, string>
) {
  const empty = Object.keys(secrets).filter((key) => secrets[key] === "")
  if (empty.length > 0)
    throw new Error(`assertNoSecrets: ${empty.join(", ")} is empty`)

  const files = await readdir(dir, { recursive: true, withFileTypes: true })
  const leaks: string[] = []
  for (const file of files) {
    if (!file.isFile()) continue
    const path = join(file.parentPath, file.name)
    const content = await readFile(path, "utf8")
    for (const [key, value] of Object.entries(secrets))
      if (content.includes(value)) leaks.push(`${key} in ${path}`)
  }
  if (leaks.length > 0)
    throw new Error(`assertNoSecrets: found ${leaks.join("; ")}`)
}
