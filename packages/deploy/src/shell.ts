import { spawn } from "node:child_process"

export interface RunOptions {
  cwd?: string
  env?: Record<string, string | undefined>
}

export interface Shell {
  run(cmd: string[], options?: RunOptions): Promise<void>
  capture(cmd: string[], options?: RunOptions): Promise<string>
}

export interface Result {
  code: number
  stdout: string
  stderr: string
}

export function exec(
  cmd: string[],
  options: RunOptions & {
    stdout?: "inherit" | "pipe"
    stderr?: "inherit" | "pipe"
  } = {}
): Promise<Result> {
  const [file, ...args] = cmd
  if (!file) throw new Error("exec: empty command")
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, {
      cwd: options.cwd,
      env: Object.fromEntries(
        Object.entries({ ...process.env, ...options.env }).filter(
          (entry): entry is [string, string] => entry[1] !== undefined
        )
      ),
      stdio: ["inherit", options.stdout ?? "pipe", options.stderr ?? "inherit"],
    })
    let stdout = ""
    let stderr = ""
    child.stdout?.on("data", (chunk: Buffer) => (stdout += chunk))
    child.stderr?.on("data", (chunk: Buffer) => (stderr += chunk))
    child.on("error", reject)
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }))
  })
}

export const shell: Shell = {
  async run(cmd, options = {}) {
    const { code } = await exec(cmd, { ...options, stdout: "inherit" })
    if (code !== 0) throw new Error(`${cmd.join(" ")} exited ${code}`)
  },
  async capture(cmd, options = {}) {
    const { code, stdout } = await exec(cmd, options)
    if (code !== 0) throw new Error(`${cmd.join(" ")} exited ${code}`)
    return stdout.trim()
  },
}
