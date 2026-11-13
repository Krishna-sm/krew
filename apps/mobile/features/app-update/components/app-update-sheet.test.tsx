import type { AppRelease } from "@krew/contracts-app-release"
import type { AlertProps } from "@krew/ui-native/components/alert"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { AppUpdateSheet } from "./app-update-sheet"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}))

const update: AppRelease = {
  version: "1.3.0",
  buildNumber: 43,
  updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
}

const render = (value: AppRelease | null) => {
  const onUpdate = vi.fn()
  const onLater = vi.fn()
  const element = AppUpdateSheet({
    update: value,
    onUpdate,
    onLater,
  }) as React.ReactElement<AlertProps>
  return { props: element.props, onUpdate, onLater }
}

describe("AppUpdateSheet", () => {
  it("stays closed without an update", () => {
    expect(render(null).props.open).toBe(false)
  })

  it("opens with the new version in its description", () => {
    const { props } = render(update)

    expect(props.open).toBe(true)
    expect(props.description).toBe(
      'common.appUpdate.description {"version":"1.3.0"}'
    )
  })

  it("installs the update from the primary action", () => {
    const { props, onUpdate } = render(update)

    props.actions?.find((a) => a.testID === "app-update-install")?.onPress?.()
    expect(onUpdate).toHaveBeenCalledWith(update)
  })

  it.each([
    [
      "Later",
      (props: AlertProps) =>
        props.actions
          ?.find((a) => a.testID === "app-update-later")
          ?.onPress?.(),
    ],
    ["a swipe down", (props: AlertProps) => props.onOpenChange(false)],
  ])("snoozes the build on %s", (_, close) => {
    const { props, onLater } = render(update)

    close(props)
    expect(onLater).toHaveBeenCalledTimes(1)
  })
})
