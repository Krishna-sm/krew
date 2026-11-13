import { describe, expect, it } from "vitest"

import {
  closedIssueNumbers,
  issueProblems,
  parsePrePushInput,
  readStamps,
} from "./push-gate"

const sha = (char: string) => char.repeat(40)

describe("parsePrePushInput", () => {
  it("keeps branch pushes and drops deletions and tags", () => {
    const stdin = [
      `refs/heads/feat/x ${sha("a")} refs/heads/feat/x ${sha("0")}`,
      `(delete) ${sha("0")} refs/heads/old ${sha("b")}`,
      `refs/tags/v1.0.0 ${sha("c")} refs/tags/v1.0.0 ${sha("0")}`,
      "",
    ].join("\n")
    expect(parsePrePushInput(stdin)).toEqual([
      { localRef: "refs/heads/feat/x", localSha: sha("a") },
    ])
  })
})

describe("closedIssueNumbers", () => {
  it("reads every closing keyword once", () => {
    expect(
      closedIssueNumbers(
        "feat: thing\n\nCloses #216\nFixes #12, resolves #216\nRefs #99"
      )
    ).toEqual([216, 12])
  })

  it("ignores plain references", () => {
    expect(closedIssueNumbers("Refs #214 and see #3")).toEqual([])
  })
})

describe("readStamps", () => {
  it("keeps only tree hashes", () => {
    expect(readStamps(`${sha("a")}\n\nnot-a-hash\n${sha("b")}\n`)).toEqual(
      new Set([sha("a"), sha("b")])
    )
  })
})

describe("issueProblems", () => {
  it("reports closed and missing issues", () => {
    expect(
      issueProblems(
        new Map([
          [1, "OPEN"],
          [2, "CLOSED"],
          [3, "MISSING"],
        ])
      )
    ).toEqual(["#2 is already closed", "#3 does not exist"])
  })
})
