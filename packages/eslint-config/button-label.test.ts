import { RuleTester } from "eslint"
import tseslint from "typescript-eslint"
import { afterAll, describe, it } from "vitest"
import { buttonLabelRule } from "./button-label.js"

RuleTester.afterAll = afterAll
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
})

ruleTester.run("krew/button-label", buttonLabelRule, {
  valid: [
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
  ],
  invalid: [
    {
      code: `<Button>{t("department.create.submit")}</Button>`,
      errors: [{ messageId: "notAction" }],
    },
    {
      code: `<Button><Button.Label>{t("role.createRole")}</Button.Label></Button>`,
      errors: [{ messageId: "notAction" }],
    },
    {
      code: `<Button><Typography>{t("role.editModal.submit")}</Typography></Button>`,
      errors: [{ messageId: "notAction" }],
    },
    {
      code: `<Button>Verify</Button>`,
      errors: [{ messageId: "hardcoded" }],
    },
    {
      code: `<Button>{isSubmitting ? "Verifying…" : "Verify"}</Button>`,
      errors: [{ messageId: "hardcoded" }, { messageId: "hardcoded" }],
    },
    {
      code: `<Button loading={isBusy} disabled={isBusy}>{isBusy ? t("common.actions.saving") : t("common.actions.save")}</Button>`,
      errors: [{ messageId: "changesWhileBusy" }],
    },
    {
      code: `<Button disabled={isArchiving || !valid}><Button.Label>{isArchiving ? t("x.submitting") : t("common.actions.archive")}</Button.Label></Button>`,
      errors: [{ messageId: "changesWhileBusy" }],
    },
    {
      code: `<Button>{submitLabel}</Button>`,
      errors: [{ messageId: "dynamicLabel" }],
    },
    {
      code: `<Button>{t(copy.action)}</Button>`,
      errors: [{ messageId: "dynamicKey" }],
    },
    {
      code: `<Button>{retryLabel ?? t("common.actions.retry")}</Button>`,
      errors: [{ messageId: "dynamicLabel" }],
    },
    {
      code: `<Button accessibilityRole="button">{t("role.createRole")}</Button>`,
      errors: [{ messageId: "notAction" }],
    },
    {
      code: `<Alert actions={[{ children: t("role.deleteModal.confirm") }]} />`,
      errors: [{ messageId: "notAction" }],
    },
    {
      code: `<Alert actions={[{ children: isDeleting ? t("role.deleteModal.deleting") : t("common.actions.delete"), loading: isDeleting }]} />`,
      errors: [{ messageId: "changesWhileBusy" }],
    },
    {
      code: "<Button>{`Create ${name}`}</Button>",
      errors: [{ messageId: "hardcoded" }],
    },
  ],
})
