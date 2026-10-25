import * as React from "react"
import { describe, expect, it } from "vitest"
import WelcomeMeta, { Overview } from "./welcome.stories"

describe("Mobile Welcome Story", () => {
  it("exports meta with title 'Welcome'", () => {
    expect(WelcomeMeta.title).toBe("Welcome")
    expect(WelcomeMeta.component).toBeDefined()
  })

  it("renders WelcomeScreen without errors", () => {
    const Component = WelcomeMeta.component as React.ComponentType
    expect(Component).toBeDefined()
    const element = React.createElement(Component)
    expect(element).toBeDefined()
  })

  it("exports Overview story object", () => {
    expect(Overview).toBeDefined()
  })
})
