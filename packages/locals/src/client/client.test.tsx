import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { locales } from "../shared/locales"
import { LocalsProvider } from "./locals-provider"
import { useT } from "./use-t"

function TestComponent() {
  const { t, locale } = useT()
  return (
    <div>
      <span id="locale">{locale}</span>
      <span id="title">{t("auth.title")}</span>
      <span id="msg">{t("auth.otp.subtitle", { phone: "+919876543210" })}</span>
    </div>
  )
}

describe("React Client Adapter", () => {
  const initialResources = {
    auth: {
      title: "Welcome to Krew",
      otp: {
        subtitle: "Enter the 6-digit code sent to {{phone}}",
      },
    },
  }

  it("renders translations synchronously with useT()", () => {
    const html = renderToString(
      <LocalsProvider locale={locales[0]} initialResources={initialResources}>
        <TestComponent />
      </LocalsProvider>
    )

    expect(html).toContain(locales[0])
    expect(html).toContain("Welcome to Krew")
    expect(html).toContain("Enter the 6-digit code sent to +919876543210")
  })

  it("throws error when useT() is used outside LocalsProvider", () => {
    expect(() => {
      renderToString(<TestComponent />)
    }).toThrowError("[locals] useT() must be used within a <LocalsProvider>.")
  })
})
