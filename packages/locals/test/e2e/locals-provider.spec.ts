import { expect, test } from "@playwright/test"

test.describe("LocalsProvider (.tsx) Playwright Regression Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await page.waitForSelector("#app-root")
  })

  test("renders initial locale and synchronous translations correctly", async ({
    page,
  }) => {
    await expect(page.locator("#current-locale")).toHaveText("en")
    await expect(page.locator("#auth-title")).toHaveText("Welcome to Krew")
    await expect(page.locator("#otp-message")).toHaveText(
      "Enter the 6-digit code sent to +919876543210"
    )
    await expect(page.locator("#pending-indicator")).toHaveText("idle")
  })

  test("switches locale and updates DOM with new namespace translations", async ({
    page,
  }) => {
    // Switch to Hindi
    await page.click("#btn-hi")

    await expect(page.locator("#current-locale")).toHaveText("hi")
    await expect(page.locator("#auth-title")).toHaveText(
      "क्रू में आपका स्वागत है"
    )
    await expect(page.locator("#otp-message")).toHaveText(
      "+919876543210 पर भेजा गया 6-अंकीय कोड दर्ज करें"
    )

    // Switch back to English
    await page.click("#btn-en")

    await expect(page.locator("#current-locale")).toHaveText("en")
    await expect(page.locator("#auth-title")).toHaveText("Welcome to Krew")
    await expect(page.locator("#otp-message")).toHaveText(
      "Enter the 6-digit code sent to +919876543210"
    )
  })

  test("regression: preserves dynamic parameter updates across rerenders", async ({
    page,
  }) => {
    await page.click("#btn-change-phone")
    await expect(page.locator("#otp-message")).toHaveText(
      "Enter the 6-digit code sent to +919988776655"
    )

    // Switching locale retains the modified dynamic parameter
    await page.click("#btn-hi")
    await expect(page.locator("#otp-message")).toHaveText(
      "+919988776655 पर भेजा गया 6-अंकीय कोड दर्ज करें"
    )
  })

  test("regression: handles rapid consecutive locale toggles without race condition", async ({
    page,
  }) => {
    // Rapid clicks trigger multiple state transitions concurrently
    await page.click("#btn-rapid-toggle")

    // Must settle reliably on the final requested locale ("hi")
    await expect(page.locator("#current-locale")).toHaveText("hi")
    await expect(page.locator("#auth-title")).toHaveText(
      "क्रू में आपका स्वागत है"
    )
    await expect(page.locator("#otp-message")).toContainText("कोड")
  })

  test("regression: verifies no unexpected browser console errors occur during navigation", async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text())
      }
    })

    await page.click("#btn-hi")
    await page.click("#btn-change-phone")
    await page.click("#btn-en")

    await expect(page.locator("#auth-title")).toHaveText("Welcome to Krew")
    expect(consoleErrors).toHaveLength(0)
  })
})
