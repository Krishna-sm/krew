import {
  AVATAR_SIZES,
  type AvatarSize,
  formatAvatarGroupLabel,
  getInitials,
} from "@krew/ui-shared/avatar"
import * as React from "react"
import { afterEach, describe, expect, it } from "vitest"
import { Avatar, AvatarGroup } from "./avatar"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withGroup(group: { size: AvatarSize } | null) {
  if (internals) internals.H = { useContext: () => group }
}

afterEach(() => {
  if (internals) internals.H = null
})

type Node = React.ReactElement<Record<string, unknown>>
type Render = (props: Record<string, unknown>) => Node

const render = (node: Node) => (node.type as Render)(node.props)
const childrenOf = (node: Node) =>
  React.Children.toArray(node.props.children as React.ReactNode) as Node[]

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (!React.isValidElement(node)) return ""
  const element = node as Node
  if (typeof element.type === "function") return textOf(render(element))
  return childrenOf(element).map(textOf).join("")
}

describe("getInitials (Native)", () => {
  it.each([
    ["Aarav Sharma", "AS"],
    ["priya", "P"],
    ["  Priya   Nair  ", "PN"],
    ["Émile Zola", "ÉZ"],
    ["👩‍💻 Coder", "👩‍💻C"],
    ["", ""],
  ])("%j → %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials)
  })
})

describe("formatAvatarGroupLabel (Native)", () => {
  it("names everyone, or counts the overflow", () => {
    expect(formatAvatarGroupLabel("Approvers", ["Aarav", "Priya"], 0)).toBe(
      "Approvers: Aarav and Priya"
    )
    expect(formatAvatarGroupLabel("Approvers", ["Aarav", "Priya"], 3)).toBe(
      "Approvers: Aarav, Priya and 3 more"
    )
  })
})

describe("Avatar (Native)", () => {
  it("is an accessible image named after the person", () => {
    withGroup(null)
    const avatar = Avatar({
      src: "https://cdn.krew.app/a.jpg",
      name: "Aarav Sharma",
    }) as Node

    expect(avatar.props.accessible).toBe(true)
    expect(avatar.props.accessibilityRole).toBe("image")
    expect(avatar.props.accessibilityLabel).toBe("Aarav Sharma")
    expect(avatar.props.style).toEqual({ width: 40, height: 40 })
    expect(avatar.props.className).toContain("rounded-chip")
    expect(avatar.props.className).toContain("border-border")
  })

  it("uses the initials as both placeholder and error fallback, with no skeleton", () => {
    withGroup(null)
    const avatar = Avatar({ src: null, name: "Priya Nair", size: "sm" }) as Node
    const image = childrenOf(avatar)[0]

    expect(image?.props.alt).toBe("")
    expect(image?.props.fill).toBe(true)
    expect(image?.props.placeholder).toBe(image?.props.errorFallback)
    expect(textOf(image?.props.placeholder as Node)).toBe("PN")
  })

  it("shows a user icon when there is no name", () => {
    withGroup(null)
    const avatar = Avatar({ src: null }) as Node
    const fallback = render(childrenOf(avatar)[0]?.props.placeholder as Node)
    const icon = childrenOf(fallback)[0]

    expect(icon?.props.name).toBe("User")
    expect(avatar.props.accessible).toBe(false)
  })

  it("renders a custom fallback", () => {
    withGroup(null)
    const custom = <React.Fragment key="mine" />
    const avatar = Avatar({
      src: null,
      name: "Priya",
      fallback: custom,
    }) as Node

    expect(childrenOf(avatar)[0]?.props.errorFallback).toBe(custom)
  })

  it.each(Object.keys(AVATAR_SIZES) as AvatarSize[])("sizes %s", (size) => {
    withGroup(null)
    const avatar = Avatar({ name: "Aarav", size }) as Node
    const px = AVATAR_SIZES[size]

    expect(avatar.props.style).toEqual({ width: px, height: px })
  })

  it("is hidden from screen readers when decorative or inside a group", () => {
    withGroup(null)
    const decorative = Avatar({ name: "Aarav", decorative: true }) as Node
    expect(decorative.props.accessible).toBe(false)
    expect(decorative.props.importantForAccessibility).toBe(
      "no-hide-descendants"
    )

    withGroup({ size: "lg" })
    const grouped = Avatar({ name: "Aarav", size: "xs" }) as Node
    expect(grouped.props.accessible).toBe(false)
    expect(grouped.props.style).toEqual({ width: 64, height: 64 })
  })

  it("passes recyclingKey down to Image", () => {
    withGroup(null)
    const avatar = Avatar({
      src: "https://cdn.krew.app/a.jpg",
      recyclingKey: "u1",
    }) as Node

    expect(childrenOf(avatar)[0]?.props.recyclingKey).toBe("u1")
  })
})

describe("AvatarGroup (Native)", () => {
  const people = ["Aarav Sharma", "Priya Nair", "Rahul Verma", "Sneha Iyer"]

  function renderGroup(max?: number) {
    const provider = AvatarGroup({
      max,
      size: "sm",
      label: "Approvers",
      children: people.map((name) => <Avatar key={name} name={name} />),
    }) as Node
    expect(provider.props.value).toEqual({ size: "sm" })
    return childrenOf(provider)[0] as Node
  }

  it("shows max avatars, a +N counter, and one accessible name", () => {
    const group = renderGroup(3)
    const items = childrenOf(group)

    expect(group.props.accessible).toBe(true)
    expect(group.props.accessibilityLabel).toBe(
      "Approvers: Aarav Sharma, Priya Nair, Rahul Verma and 1 more"
    )
    expect(items).toHaveLength(4)
    expect(items[1]?.props.className).toContain("-ml-2")
    expect(items[1]?.props.className).toContain("bg-surface")
    expect(items[3]?.props.testID).toBe("avatar-group-overflow")
    expect(textOf(items[3])).toBe("+1")
  })

  it("has no counter when everyone fits", () => {
    const group = renderGroup()

    expect(childrenOf(group)).toHaveLength(4)
    expect(group.props.accessibilityLabel).toBe(
      "Approvers: Aarav Sharma, Priya Nair, Rahul Verma and Sneha Iyer"
    )
  })
})
