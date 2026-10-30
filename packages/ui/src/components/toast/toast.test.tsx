// @vitest-environment happy-dom
import {
  TOAST_DURATION,
  TOAST_DURATION_LONG,
  TOAST_EXIT_DURATION,
} from "@krew/ui-shared/toast"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { toast, Toaster, type ToastPosition } from "./toast"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

const render = (position?: ToastPosition) =>
  act(() => root.render(<Toaster position={position} />))

const visibleToasts = () => [
  ...document.querySelectorAll<HTMLElement>("[data-toast]:not([data-closing])"),
]

const settle = () => act(() => vi.advanceTimersByTime(TOAST_EXIT_DURATION))

beforeEach(() => {
  vi.useFakeTimers()
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => toast.dismiss())
  settle()
  act(() => root.unmount())
  document.body.innerHTML = ""
  vi.useRealTimers()
})

describe("Toast", () => {
  it("renders nothing on the server", () => {
    toast("Server")
    expect(renderToString(<Toaster />)).not.toContain("Server")
    toast.dismiss()
  })

  it("renders a neutral toast as a status without an icon", () => {
    render()
    act(() => {
      toast("Copied to clipboard")
    })
    const [item] = visibleToasts()
    expect(item?.getAttribute("role")).toBe("status")
    expect(item?.textContent).toBe("Copied to clipboard")
    expect(item?.querySelector("[data-testid='toast-icon']")).toBeNull()
  })

  it.each([
    ["success", "Success", "status"],
    ["info", "Info", "status"],
    ["warning", "Warning", "status"],
    ["error", "Error", "alert"],
  ] as const)(
    "renders %s with its icon, label and role",
    (variant, label, role) => {
      render()
      act(() => {
        toast[variant]("Message")
      })
      const [item] = visibleToasts()
      expect(item?.getAttribute("role")).toBe(role)
      expect(item?.querySelector("[data-testid='toast-icon']")).not.toBeNull()
      expect(item?.textContent).toContain(`${label}: Message`)
    }
  )

  it("puts the description on its own line, indented under the title", () => {
    render()
    act(() => {
      toast.success("Copied", { description: "Ready to paste." })
    })
    const description = [...visibleToasts()[0]!.querySelectorAll("span")].find(
      (node) => node.textContent === "Ready to paste."
    )
    expect(description?.className).toContain("pl-8")
    expect(description?.className).toContain("line-clamp-2")
  })

  it("shows a spinner while loading, then the result in the same toast", () => {
    render()
    let id = ""
    act(() => {
      id = toast.loading("Saving")
    })
    const [loading] = visibleToasts()
    expect(loading?.textContent).toBe("Loading: Saving")
    expect(
      loading
        ?.querySelector("[data-testid='toast-icon']")
        ?.getAttribute("class")
    ).toContain("animate-spin")
    expect(loading?.querySelector("[aria-label='Dismiss']")).toBeNull()

    act(() => {
      toast.success("Saved", { id })
    })
    expect(visibleToasts().map((item) => item.textContent)).toEqual([
      "Success: Saved",
    ])
  })

  it("runs the action once and closes the toast", () => {
    const onClick = vi.fn()
    render()
    act(() => {
      toast("Leave cancelled", { action: { label: "Undo", onClick } })
    })
    const undo = [...document.querySelectorAll("button")].find(
      (button) => button.textContent === "Undo"
    )
    act(() => undo?.click())
    act(() => undo?.click())
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(visibleToasts()).toHaveLength(0)
  })

  it("closes from the Dismiss button", () => {
    render()
    act(() => {
      toast("Closable", { dismissible: true })
    })
    act(() =>
      document
        .querySelector<HTMLButtonElement>("[aria-label='Dismiss']")
        ?.click()
    )
    expect(visibleToasts()).toHaveLength(0)
    settle()
    expect(document.querySelector("[data-toast]")).toBeNull()
  })

  it("auto-dismisses after the default duration", () => {
    render()
    act(() => {
      toast("Saved")
    })
    act(() => vi.advanceTimersByTime(TOAST_DURATION))
    expect(visibleToasts()).toHaveLength(0)
  })

  it("pauses while the pointer is over the stack", () => {
    render()
    act(() => {
      toast("Hover me")
    })
    const stack = document.querySelector("[data-toast-position='top-right']")
    act(() => {
      stack?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }))
    })
    act(() => vi.advanceTimersByTime(TOAST_DURATION_LONG))
    expect(visibleToasts()).toHaveLength(1)
  })

  it("shows at most three per position, newest nearest the edge", () => {
    render("top-right")
    act(() => {
      for (const n of [1, 2, 3, 4, 5]) toast(`Toast ${n}`)
    })
    expect(visibleToasts().map((item) => item.textContent)).toEqual([
      "Toast 5",
      "Toast 4",
      "Toast 3",
    ])
  })

  it("places a per-call position in its own stack", () => {
    render("bottom-center")
    act(() => {
      toast("Default")
      toast("Override", { position: "top-left" })
    })
    expect(
      document.querySelector("[data-toast-position='top-left']")?.textContent
    ).toBe("Override")
    expect(
      document.querySelector("[data-toast-position='bottom-center']")
        ?.textContent
    ).toBe("Default")
  })

  it("does not move focus when a toast appears, and F6 reaches it", () => {
    render()
    const trigger = document.createElement("input")
    document.body.appendChild(trigger)
    trigger.focus()
    act(() => {
      toast("Quiet")
    })
    expect(document.activeElement).toBe(trigger)

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "F6" }))
    })
    expect(document.activeElement).toBe(visibleToasts()[0])
  })
})
