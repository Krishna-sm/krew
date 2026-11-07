export const GATE_STEPS = [
  ["format:check"],
  ["check:deps"],
  ["check:components-doc"],
  ["lint"],
  ["typecheck"],
  ["test"],
  ["build"],
] as const

export const STAMP_FILE = "krew-verified-trees"

const ZERO_SHA = /^0+$/

export interface PushedRef {
  localRef: string
  localSha: string
}

export function parsePrePushInput(stdin: string): PushedRef[] {
  return stdin
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .flatMap((fields) => {
      const [localRef, localSha] = fields
      return fields.length === 4 && localRef && localSha
        ? [{ localRef, localSha }]
        : []
    })
    .filter(
      ({ localRef, localSha }) =>
        !ZERO_SHA.test(localSha) && !localRef.startsWith("refs/tags/")
    )
}

export function closedIssueNumbers(message: string): number[] {
  const numbers = [
    ...message.matchAll(
      /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+#(\d+)\b/gi
    ),
  ].map(([, number]) => Number(number))
  return [...new Set(numbers)]
}

export function readStamps(contents: string): Set<string> {
  return new Set(
    contents
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => /^[0-9a-f]{40,64}$/.test(line))
  )
}

export type IssueState = "OPEN" | "CLOSED" | "MISSING"

export function issueProblems(states: Map<number, IssueState>): string[] {
  return [...states]
    .filter(([, state]) => state !== "OPEN")
    .map(([number, state]) =>
      state === "MISSING"
        ? `#${number} does not exist`
        : `#${number} is already closed`
    )
}
