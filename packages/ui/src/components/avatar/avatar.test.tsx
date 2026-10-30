// @vitest-environment happy-dom
import {
  AVATAR_SIZES,
  formatAvatarGroupLabel,
  getInitials,
} from "@krew/ui-shared/avatar"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Avatar, AvatarGroup } from "./avatar"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(false)
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

function render(ui: React.ReactNode) {
  act(() => root.render(ui))
}

describe("getInitials", () => {
  it.each([
    ["Aarav Sharma", "AS"],
    ["priya", "P"],
    ["  Priya   Nair  ", "PN"],
    ["Aarav Kumar Sharma", "AS"],
    ["Émile Zola", "ÉZ"],
    ["👩‍💻 Coder", "👩‍💻C"],
    ["", ""],
  ])("%j → %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials)
  })
})

describe("formatAvatarGroupLabel", () => {
  it("lists everyone when nothing overflows", () => {
    expect(
      formatAvatarGroupLabel("Approvers", ["Aarav", "Priya", "Rahul"], 0)
    ).toBe("Approvers: Aarav, Priya and Rahul")
  })

  it("counts the people past max", () => {
    expect(formatAvatarGroupLabel("Approvers", ["Aarav", "Priya"], 3)).toBe(
      "Approvers: Aarav, Priya and 3 more"
    )
  })

  it("works without a label", () => {
    expect(formatAvatarGroupLabel(undefined, ["Aarav"], 0)).toBe("Aarav")
  })
})

describe("Avatar (Web)", () => {
  it("shows initials straight away and fades the photo in over them", () => {
    render(<Avatar src="/aarav.jpg" name="Aarav Sharma" />)

    const avatar = container.querySelector('[role="img"]')
    expect(avatar?.getAttribute("aria-label")).toBe("Aarav Sharma")
    expect(avatar?.textContent).toBe("AS")
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("")
    expect(container.querySelector(".skeleton-shimmer")).toBeNull()

    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("load"))
    })
    expect(avatar?.textContent).toBe("")
  })

  it("falls back to initials when the photo fails", () => {
    render(<Avatar src="/broken.jpg" name="Priya Nair" />)
    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("error"))
    })

    expect(container.querySelector("img")).toBeNull()
    expect(container.textContent).toBe("PN")
  })

  it("shows initials without a request when src is empty", () => {
    render(<Avatar src={null} name="Priya Nair" size="sm" />)

    expect(container.querySelector("img")).toBeNull()
    expect(container.textContent).toBe("PN")
  })

  it("shows a user icon when there is no name", () => {
    render(<Avatar src={null} />)

    expect(container.querySelector("svg")).not.toBeNull()
    expect(container.querySelector('[role="img"]')).toBeNull()
  })

  it("renders a custom fallback", () => {
    render(
      <Avatar src={null} name="Priya" fallback={<div data-testid="mine" />} />
    )

    expect(container.querySelector('[data-testid="mine"]')).not.toBeNull()
  })

  it.each(["xs", "sm", "md", "lg"] as const)(
    "sizes %s from AVATAR_SIZES",
    (size) => {
      const px = AVATAR_SIZES[size]
      render(<Avatar name="Aarav" size={size} />)

      const avatar = container.querySelector<HTMLElement>('[role="img"]')
      expect(avatar?.style.width).toBe(`${px}px`)
      expect(avatar?.style.height).toBe(`${px}px`)
    }
  )

  it("is hidden from screen readers when decorative", () => {
    render(<Avatar name="Aarav Sharma" decorative />)

    expect(container.querySelector('[role="img"]')).toBeNull()
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe(
      "true"
    )
  })
})

describe("AvatarGroup (Web)", () => {
  const people = [
    "Aarav Sharma",
    "Priya Nair",
    "Rahul Verma",
    "Sneha Iyer",
    "Vikram Rao",
  ]

  it("shows max avatars, a +N counter, and one accessible name", () => {
    render(
      <AvatarGroup max={3} size="sm" label="Approvers">
        {people.map((name) => (
          <Avatar key={name} name={name} src={null} />
        ))}
      </AvatarGroup>
    )

    const group = container.querySelector('[role="group"]')
    expect(group?.getAttribute("aria-label")).toBe(
      "Approvers: Aarav Sharma, Priya Nair, Rahul Verma and 2 more"
    )
    expect(container.querySelectorAll('[role="img"]')).toHaveLength(0)
    expect(group?.textContent).toBe("ASPNRV+2")
  })

  it("sizes every avatar from the group", () => {
    render(
      <AvatarGroup size="lg">
        <Avatar name="Aarav" size="xs" />
        <Avatar name="Priya" />
      </AvatarGroup>
    )

    const avatars = container.querySelectorAll<HTMLElement>(
      '[aria-hidden="true"].rounded-chip'
    )
    expect(avatars).toHaveLength(2)
    for (const avatar of avatars) expect(avatar.style.width).toBe("64px")
  })

  it("has no counter when everyone fits", () => {
    render(
      <AvatarGroup max={3} label="Approvers">
        <Avatar name="Aarav" />
        <Avatar name="Priya" />
      </AvatarGroup>
    )

    expect(container.textContent).not.toContain("+")
    expect(
      container.querySelector('[role="group"]')?.getAttribute("aria-label")
    ).toBe("Approvers: Aarav and Priya")
  })
})
