import { appendFile, readFile } from "node:fs/promises"
import { join } from "node:path"
import { text } from "node:stream/consumers"
import { parseArgs } from "node:util"

import {
  closedIssueNumbers,
  GATE_STEPS,
  issueProblems,
  parsePrePushInput,
  readStamps,
  STAMP_FILE,
  type IssueState,
} from "../push-gate"
import { exec, shell } from "../shell"

const { values } = parseArgs({
  options: {
    "pre-push": { type: "boolean" },
    "if-needed": { type: "boolean" },
  },
})

const git = (...args: string[]) => shell.capture(["git", ...args])
const root = await git("rev-parse", "--show-toplevel")
const stampPath = join(
  await git("rev-parse", "--path-format=absolute", "--git-common-dir"),
  STAMP_FILE
)
const stamps = readStamps(await readFile(stampPath, "utf8").catch(() => ""))
const treeOf = (sha: string) => git("rev-parse", `${sha}^{tree}`)
const isClean = async () => (await git("status", "--porcelain")) === ""

async function runGate() {
  if (!(await isClean()))
    throw new Error(
      "verify: the working tree has uncommitted changes, so the checks would not test what you push. Commit or stash them, then run `bun run verify`."
    )
  for (const step of GATE_STEPS) {
    console.log(`\nverify: bun run ${step.join(" ")}`)
    await shell.run(["bun", "run", ...step], { cwd: root })
  }
  const tree = await treeOf("HEAD")
  await appendFile(stampPath, `${tree}\n`)
  stamps.add(tree)
  console.log(`\nverify: passed, recorded tree ${tree.slice(0, 12)}`)
}

async function issueState(number: number): Promise<IssueState> {
  const { code, stdout, stderr } = await exec(
    ["gh", "issue", "view", String(number), "--json", "state", "-q", ".state"],
    { stderr: "pipe" }
  )
  if (code === 0) return stdout.trim() === "OPEN" ? "OPEN" : "CLOSED"
  if (/could not resolve|not found/i.test(stderr)) return "MISSING"
  throw new Error(`verify: could not read issue #${number}: ${stderr.trim()}`)
}

async function checkIssues(sha: string) {
  const messages = await git("log", "--format=%B", sha, "--not", "--remotes")
  const numbers = closedIssueNumbers(messages)
  const states = new Map<number, IssueState>()
  for (const number of numbers) states.set(number, await issueState(number))
  const problems = issueProblems(states)
  if (problems.length)
    throw new Error(
      `verify: commits being pushed close issues that can't be closed: ${problems.join(", ")}`
    )
}

async function prePush() {
  const head = await git("rev-parse", "HEAD")
  for (const { localRef, localSha } of parsePrePushInput(
    await text(process.stdin)
  )) {
    if (!stamps.has(await treeOf(localSha))) {
      if (localSha !== head)
        throw new Error(
          `verify: ${localRef} was never checked. Check it out and run \`bun run verify\`, then push again.`
        )
      await runGate()
    }
    await checkIssues(localSha)
  }
}

try {
  if (values["pre-push"]) await prePush()
  else if (values["if-needed"] && stamps.has(await treeOf("HEAD")))
    console.log("verify: this tree already passed")
  else await runGate()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
