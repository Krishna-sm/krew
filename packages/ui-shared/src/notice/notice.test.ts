import { describe, expect, it } from "vitest"

import { contrastRatio } from "../tokens/contrast"
import { colors } from "../tokens/tokens"
import { NOTICE_TONES, NOTICE_VARIANTS, noticeAnnouncement } from "./notice"

describe("notice tones", () => {
  it("interrupts screen readers only for warning and danger", () => {
    const urgent = NOTICE_VARIANTS.filter((v) => NOTICE_TONES[v].urgent)
    expect(urgent).toEqual(["warning", "danger"])
  })

  it("uses the same status tokens and icons as Badge and Toast", () => {
    expect(NOTICE_TONES.success).toMatchObject({
      background: "status-approved-bg",
      foreground: "status-approved",
      icon: "CheckCircle",
    })
    expect(NOTICE_TONES.danger).toMatchObject({
      background: "status-rejected-bg",
      foreground: "status-rejected",
      icon: "XCircle",
    })
  })

  describe.each(NOTICE_VARIANTS)("%s contrast on its tint", (variant) => {
    const { background, foreground } = NOTICE_TONES[variant]

    it.each(["light", "dark"] as const)("%s theme", (theme) => {
      const tint = colors[background][theme]
      expect(contrastRatio(colors.text[theme], tint)).toBeGreaterThanOrEqual(
        4.5
      )
      expect(
        contrastRatio(colors["text-muted"][theme], tint)
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrastRatio(colors[foreground][theme], tint)
      ).toBeGreaterThanOrEqual(3)
    })
  })
})

describe("noticeAnnouncement", () => {
  it("reads the variant, title and description", () => {
    expect(
      noticeAnnouncement("warning", {
        title: "Attendance not marked",
        description: "You missed punch-in on Monday.",
      })
    ).toBe("Warning: Attendance not marked. You missed punch-in on Monday.")
  })

  it("reads a description-only notice", () => {
    expect(
      noticeAnnouncement("info", {
        description: "Payslips publish on the 1st.",
      })
    ).toBe("Info: Payslips publish on the 1st.")
  })
})
