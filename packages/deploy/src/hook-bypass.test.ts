import { describe, expect, it } from "vitest"

import { findHookBypass } from "./hook-bypass"

describe("findHookBypass", () => {
  it.each([
    ["git commit --no-verify -m wip", "git commit --no-verify"],
    ["git commit -n -m wip", "git commit -n"],
    ["git commit -nm wip", "git commit -n"],
    ["git commit -anm wip", "git commit -n"],
    ["git push --no-verify origin main", "git push --no-verify"],
    ["git push -u --no-verify", "git push --no-verify"],
    ["HUSKY=0 git commit -m wip", "HUSKY=0"],
    ["env HUSKY=0 git push", "HUSKY=0"],
    ["export HUSKY=0", "HUSKY=0"],
    ["git -c core.hooksPath=/dev/null commit -m wip", "git -c core.hooksPath"],
    ["git config core.hooksPath /tmp/none", "git config core.hooksPath"],
    ["git -C apps/web commit --no-verify", "git commit --no-verify"],
    ["bun run lint && git commit -n -m x", "git commit -n"],
    ["cd apps; git push --no-verify", "git push --no-verify"],
    ["bash -c 'git commit -n -m wip'", "git commit -n"],
    ['sh -c "HUSKY=0 git push"', "HUSKY=0"],
    ['eval "git push --no-verify"', "git push --no-verify"],
  ])("blocks %s", (command, reason) => {
    expect(findHookBypass(command)).toBe(reason)
  })

  it.each([
    "git commit -m wip",
    "git push -n origin main",
    "git push --dry-run",
    "git push -u origin feat/x",
    'git commit -m "explain why --no-verify and -n are blocked"',
    "git commit -m 'HUSKY=0 is blocked too'",
    "git commit -F - <<'EOF'\nblock git commit --no-verify\nEOF",
    "git log -n 5",
    "git diff --no-verify-not-a-flag",
    "echo git commit --no-verify",
    "grep -rn HUSKY=0 .husky",
    "bun run push",
    "bash -c 'bun run verify'",
  ])("allows %s", (command) => {
    expect(findHookBypass(command)).toBeNull()
  })
})
