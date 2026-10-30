import { describe, expect, it } from "vitest"
import {
  AVATAR_SIZES,
  firstGrapheme,
  formatAvatarGroupLabel,
  getInitials,
} from "./index"

describe("avatar shared", () => {
  it("defines avatar sizes correctly", () => {
    expect(AVATAR_SIZES).toEqual({
      xs: 24,
      sm: 32,
      md: 40,
      lg: 64,
    })
  })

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
  })

  it("formats avatar group labels", () => {
    expect(formatAvatarGroupLabel(undefined, ["Alice"], 0)).toBe("Alice")
    expect(formatAvatarGroupLabel(undefined, ["Alice", "Bob"], 0)).toBe(
      "Alice and Bob"
    )
    expect(formatAvatarGroupLabel("Approvers", ["Alice", "Bob"], 2)).toBe(
      "Approvers: Alice, Bob and 2 more"
    )
  })
})
