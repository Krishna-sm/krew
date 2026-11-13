import { describe, expect, it } from "vitest"

import { lintSource } from "./check-rules"

describe("Architectural AST Rules (check-rules)", () => {
  describe("krew/button-label", () => {
    const valid = [
      `<Button>{t("common.actions.create")}</Button>`,
      `<Button><Button.Label>{t("common.actions.save")}</Button.Label></Button>`,
      `<Button><Typography variant="body-14-medium">{t("common.actions.cancel")}</Typography></Button>`,
      `<Button loading={isBusy} disabled={isBusy}>{t("common.actions.create")}</Button>`,
      `<Button disabled={isBusy}>{isEdit ? t("common.actions.save") : t("common.actions.create")}</Button>`,
      `<Button aria-label={t("department.actions.moreOptions", { name })}><Icon name="DotsThreeVertical" /></Button>`,
      `<Button><View><Typography>{item.name}</Typography><Typography>{t("role.members")}</Typography></View></Button>`,
      `<Button>{dept.memberCount}</Button>`,
      `<Button><Icon name="Plus" />{t("common.actions.create")}</Button>`,
      `<Button>{t("common.actions.review")}<Badge>{count}</Badge></Button>`,
      `<Button>{hasBadge && <Badge>{count}</Badge>}</Button>`,
      `<Button accessibilityRole="tab" accessibilityState={{ selected }}>{t("common.profile.overview")}</Button>`,
      `<Button accessibilityRole="radio"><Typography>{t(labelKey)}</Typography></Button>`,
      `<Button aria-current={isSelected}><Typography>{memberCountText}</Typography></Button>`,
      `<Alert actions={[{ children: t("common.actions.cancel") }, { children: t("common.actions.delete"), loading: isDeleting }]} />`,
    ]

    for (const code of valid) {
      it(`passes for: ${code}`, () => {
        const violations = lintSource(
          "apps/web/test.tsx",
          `export const X = () => (${code})`
        )
        const buttonViolations = violations.filter(
          (v) => v.rule === "krew/button-label"
        )
        expect(buttonViolations).toEqual([])
      })
    }

    const invalid = [
      {
        code: `<Button>{t("department.create.submit")}</Button>`,
        messageIncludes: "common.actions",
      },
      {
        code: `<Button><Button.Label>{t("role.createRole")}</Button.Label></Button>`,
        messageIncludes: "common.actions",
      },
      {
        code: `<Button><Typography>{t("role.editModal.submit")}</Typography></Button>`,
        messageIncludes: "common.actions",
      },
      {
        code: `<Button>Verify</Button>`,
        messageIncludes: "never a hardcoded string",
      },
      {
        code: `<Button>{isSubmitting ? "Verifying…" : "Verify"}</Button>`,
        messageIncludes: "never a hardcoded string",
      },
      {
        code: `<Button loading={isBusy} disabled={isBusy}>{isBusy ? t("common.actions.saving") : t("common.actions.save")}</Button>`,
        messageIncludes: "keeps its label while it works",
      },
      {
        code: `<Alert actions={[{ children: "Delete" }]} />`,
        messageIncludes: "never a hardcoded string",
      },
      {
        code: `<Alert actions={[{ children: t("not.an.action") }]} />`,
        messageIncludes: "common.actions",
      },
    ]

    for (const { code, messageIncludes } of invalid) {
      it(`fails for: ${code}`, () => {
        const violations = lintSource(
          "apps/web/test.tsx",
          `export const X = () => (${code})`
        )
        const buttonViolations = violations.filter(
          (v) => v.rule === "krew/button-label"
        )
        expect(buttonViolations.length).toBeGreaterThan(0)
        expect(buttonViolations[0]?.message).toContain(messageIncludes)
      })
    }
  })

  describe("no-role-name", () => {
    it.each([
      ["===", 'export const x = role === "admin"'],
      ["!==", 'export const x = "super_admin" !== role'],
      ["switch", 'switch (role) { case "manager": break }'],
      ["includes", 'export const x = ["admin", "employee"].includes(role)'],
    ])("fails when code branches on role name with %s", (_, code) => {
      const violations = lintSource(
        "src/service.ts",
        `declare const role: string;\n${code}`
      )
      expect(violations.some((v) => v.rule === "no-role-name")).toBe(true)
    })

    it("allows role comparisons in tests and seeds", () => {
      const testV = lintSource(
        "src/service.test.ts",
        'const x = role === "admin"'
      )
      expect(testV.filter((v) => v.rule === "no-role-name")).toEqual([])

      const seedV = lintSource(
        "packages/db/src/seed/user.ts",
        'const x = role === "admin"'
      )
      expect(seedV.filter((v) => v.rule === "no-role-name")).toEqual([])
    })
  })

  describe("no-inline-parsing", () => {
    it("flags schema.safeParse in controller and service", () => {
      const v1 = lintSource(
        "src/controllers/user.ts",
        "declare const schema: { safeParse: (arg: unknown) => unknown }; export const x = schema.safeParse({})"
      )
      expect(v1.some((x) => x.rule === "no-inline-parsing")).toBe(true)

      const v2 = lintSource(
        "server/services/user.ts",
        "declare const schema: { parse: (arg: unknown) => unknown }; export const x = schema.parse({})"
      )
      expect(v2.some((x) => x.rule === "no-inline-parsing")).toBe(true)
    })

    it("allows JSON.parse in controller", () => {
      const v = lintSource(
        "src/controllers/user.ts",
        "export const x = JSON.parse('{}')"
      )
      expect(v.filter((x) => x.rule === "no-inline-parsing")).toEqual([])
    })

    it("allows schema parsing in tests, lib, and server providers", () => {
      const vTest = lintSource(
        "src/controllers/user.test.ts",
        "schema.safeParse({})"
      )
      expect(vTest.filter((x) => x.rule === "no-inline-parsing")).toEqual([])

      const vLib = lintSource("src/lib/helper.ts", "schema.safeParse({})")
      expect(vLib.filter((x) => x.rule === "no-inline-parsing")).toEqual([])

      const vProvider = lintSource(
        "server/providers/vendor.ts",
        "schema.safeParse({})"
      )
      expect(vProvider.filter((x) => x.rule === "no-inline-parsing")).toEqual(
        []
      )
    })
  })

  describe("no-hardcoded-strings in UI", () => {
    it("flags hardcoded text in JSX in UI", () => {
      const v = lintSource(
        "apps/web/view.tsx",
        "export const V = () => <div>Hardcoded string</div>"
      )
      expect(v.some((x) => x.rule === "no-hardcoded-strings")).toBe(true)
    })

    it("flags hardcoded expression string in JSX in UI", () => {
      const v = lintSource(
        "apps/web/view.tsx",
        'export const V = () => <div>{"Hardcoded expression"}</div>'
      )
      expect(v.some((x) => x.rule === "no-hardcoded-strings")).toBe(true)
    })

    it("flags hardcoded string in children prop in UI", () => {
      const v = lintSource(
        "apps/mobile/view.tsx",
        'export const V = () => <div children="Hardcoded children" />'
      )
      expect(v.some((x) => x.rule === "no-hardcoded-strings")).toBe(true)
    })

    it("allows localized strings via t() in UI", () => {
      const v = lintSource(
        "apps/web/view.tsx",
        'export const V = () => <div>{t("common.title")}</div>'
      )
      expect(v.filter((x) => x.rule === "no-hardcoded-strings")).toEqual([])
    })
  })

  describe("React.forwardRef deprecation", () => {
    it("flags import { forwardRef } from 'react'", () => {
      const v = lintSource(
        "sample.tsx",
        'import { forwardRef } from "react"; export const x = forwardRef;'
      )
      expect(v.some((x) => x.rule === "no-forward-ref")).toBe(true)
    })

    it("flags direct forwardRef call", () => {
      const v = lintSource(
        "sample.tsx",
        "declare const forwardRef: (fn: unknown) => unknown; export const Box = forwardRef(() => null);"
      )
      expect(v.some((x) => x.rule === "no-forward-ref")).toBe(true)
    })

    it("flags React.ForwardRefExoticComponent type reference", () => {
      const v = lintSource(
        "sample.tsx",
        "export type Box = React.ForwardRefExoticComponent<unknown>;"
      )
      expect(v.some((x) => x.rule === "no-forward-ref")).toBe(true)
    })
  })

  describe("Animated native image ban", () => {
    it("flags <Animated.Image />", () => {
      const v = lintSource(
        "sample.tsx",
        "export const A = () => <Animated.Image />;"
      )
      expect(v.some((x) => x.rule === "no-animated-image")).toBe(true)
    })

    it("flags Animated.createAnimatedComponent(Image)", () => {
      const v = lintSource(
        "sample.tsx",
        "export const C = Animated.createAnimatedComponent(Image);"
      )
      expect(v.some((x) => x.rule === "no-animated-image")).toBe(true)
    })
  })

  describe("turbo/no-undeclared-env-vars", () => {
    it("flags undeclared env var", () => {
      const v = lintSource("sample.ts", "const x = process.env.UNKNOWN_VAR", {
        allowedEnvVars: new Set(["NODE_ENV", "PATH", "CI"]),
      })
      expect(v.some((x) => x.rule === "turbo/no-undeclared-env-vars")).toBe(
        true
      )
    })

    it("allows declared env var", () => {
      const v = lintSource("sample.ts", "const x = process.env.NODE_ENV", {
        allowedEnvVars: new Set(["NODE_ENV", "PATH", "CI"]),
      })
      expect(
        v.filter((x) => x.rule === "turbo/no-undeclared-env-vars")
      ).toEqual([])
    })
  })

  describe("krew/no-direct-date-fns", () => {
    it("flags direct date-fns import outside packages/infra/src/date", () => {
      const v = lintSource(
        "apps/web/component.tsx",
        'import { format } from "date-fns"'
      )
      expect(v.some((x) => x.rule === "krew/no-direct-date-fns")).toBe(true)
    })

    it("flags subpath date-fns import outside packages/infra/src/date", () => {
      const v = lintSource(
        "apps/mobile/component.tsx",
        'import format from "date-fns/format"'
      )
      expect(v.some((x) => x.rule === "krew/no-direct-date-fns")).toBe(true)
    })

    it("allows date-fns import inside packages/infra/src/date", () => {
      const v = lintSource(
        "packages/infra/src/date/time.ts",
        'import { format } from "date-fns"'
      )
      expect(v.some((x) => x.rule === "krew/no-direct-date-fns")).toBe(false)
    })
  })

  describe("krew/no-raw-date-methods", () => {
    it("flags toLocaleDateString()", () => {
      const v = lintSource(
        "apps/web/page.tsx",
        "const s = new Date().toLocaleDateString()"
      )
      expect(v.some((x) => x.rule === "krew/no-raw-date-methods")).toBe(true)
    })

    it("flags toLocaleTimeString()", () => {
      const v = lintSource(
        "apps/mobile/screen.tsx",
        "const s = new Date().toLocaleTimeString()"
      )
      expect(v.some((x) => x.rule === "krew/no-raw-date-methods")).toBe(true)
    })

    it("flags toLocaleString()", () => {
      const v = lintSource(
        "apps/web/page.tsx",
        "const s = new Date().toLocaleString()"
      )
      expect(v.some((x) => x.rule === "krew/no-raw-date-methods")).toBe(true)
    })
  })
})
