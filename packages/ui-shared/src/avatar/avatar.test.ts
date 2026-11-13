import { describe, expect, it } from "vitest"

import { firstGrapheme, formatAvatarGroupLabel, getInitials } from "./index"

describe("avatar shared", () => {
  it("extracts first grapheme correctly", () => {
    expect(firstGrapheme("John")).toBe("J")
    expect(firstGrapheme("")).toBe("")
  })

  it("calculates initials for single and multi-word names", () => {
    expect(getInitials("")).toBe("")
    expect(getInitials("Alice")).toBe("A")
    expect(getInitials("Alice Smith")).toBe("AS")
    expect(getInitials("Alice Bob Charlie Smith")).toBe("AS")
    expect(getInitials("  priya   sharma  ")).toBe("PS")
    expect(getInitials("priya")).toBe("P")
    expect(getInitials("  Priya   Nair  ")).toBe("PN")
    expect(getInitials("Aarav Kumar Sharma")).toBe("AS")
    expect(getInitials("Émile Zola")).toBe("ÉZ")
    expect(getInitials("👩‍💻 Coder")).toBe("👩‍💻C")
  })

  it("formats avatar group labels", () => {
    expect(formatAvatarGroupLabel(undefined, ["Alice"], 0)).toBe("Alice")
    expect(formatAvatarGroupLabel(undefined, ["Alice", "Bob"], 0)).toBe(
      "Alice and Bob"
    )
    expect(formatAvatarGroupLabel("Approvers", ["Alice", "Bob"], 2)).toBe(
      "Approvers: Alice, Bob and 2 more"
    )
    expect(
      formatAvatarGroupLabel("Approvers", ["Aarav", "Priya", "Rahul"], 0)
    ).toBe("Approvers: Aarav, Priya and Rahul")
    expect(formatAvatarGroupLabel("Approvers", ["Aarav", "Priya"], 3)).toBe(
      "Approvers: Aarav, Priya and 3 more"
    )
  })
})
