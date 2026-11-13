import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  createToastApi,
  createToastStore,
  layoutDeck,
  TOAST_DECK,
  TOAST_DURATION,
  TOAST_DURATION_LONG,
  TOAST_EXIT_DURATION,
  type ToastStore,
} from "./store"

type Position = "top" | "bottom"

let store: ToastStore<Position>

const openTitles = () =>
  store
    .getSnapshot()
    .filter((toast) => !toast.closing)
    .map((toast) => toast.title)

beforeEach(() => {
  vi.useFakeTimers()
  store = createToastStore<Position>("bottom")
})

afterEach(() => {
  vi.useRealTimers()
})

describe("toast api", () => {
  it("adds one toast per variant and returns its id", () => {
    const toast = createToastApi(store)
    const ids = [
      toast("Copied"),
      toast.success("Sent"),
      toast.info("Sync"),
      toast.warning("Offline"),
      toast.error("Failed"),
    ]

    expect(new Set(ids).size).toBe(5)
    expect(store.getSnapshot().map((t) => t.variant)).toEqual([
      "neutral",
      "success",
      "info",
      "warning",
      "error",
    ])
  })

  it("dismisses one toast or all of them", () => {
    const toast = createToastApi(store)
    const first = toast("First")
    toast("Second")

    toast.dismiss(first)
    expect(openTitles()).toEqual(["Second"])

    toast.dismiss()
    expect(openTitles()).toEqual([])
    vi.advanceTimersByTime(TOAST_EXIT_DURATION)
    expect(store.getSnapshot()).toEqual([])
  })
})

describe("durations", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("closes a plain toast after the default duration", () => {
    store.add("success", "Saved")
    vi.advanceTimersByTime(TOAST_DURATION - 1)
    expect(openTitles()).toEqual(["Saved"])
    vi.advanceTimersByTime(1)
    expect(openTitles()).toEqual([])
  })

  it("gives a toast with a description or an action the long duration", () => {
    store.add("info", "Described", { description: "More" })
    store.add("info", "Actionable", {
      action: { label: "Undo", onClick: () => {} },
    })
    vi.advanceTimersByTime(TOAST_DURATION)
    expect(openTitles()).toEqual(["Described", "Actionable"])
    vi.advanceTimersByTime(TOAST_DURATION_LONG - TOAST_DURATION)
    expect(openTitles()).toEqual([])
  })

  it("keeps an error and an Infinity toast until dismissed, with a close button", () => {
    store.add("error", "Failed")
    store.add("neutral", "Pinned", { duration: Infinity, dismissible: false })
    vi.advanceTimersByTime(60_000)
    expect(openTitles()).toEqual(["Failed", "Pinned"])
    expect(store.getSnapshot().every((t) => t.dismissible)).toBe(true)
  })
})

describe("loading", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("stays until replaced, with no close button", () => {
    const toast = createToastApi(store)
    const id = toast.loading("Saving leave request")
    vi.advanceTimersByTime(60_000)
    const [loading] = store.getSnapshot()
    expect(loading).toMatchObject({ variant: "loading", dismissible: false })

    toast.success("Leave request sent", { id })
    expect(openTitles()).toEqual(["Leave request sent"])
    vi.advanceTimersByTime(TOAST_DURATION)
    expect(openTitles()).toEqual([])
  })

  it("turns into an error that stays until dismissed", () => {
    const toast = createToastApi(store)
    const id = toast.loading("Saving")
    toast.error("Could not save changes", { id })
    expect(store.getSnapshot()).toEqual([
      expect.objectContaining({ id, variant: "error", dismissible: true }),
    ])
  })
})

describe("before the toaster mounts", () => {
  it("buffers toasts and starts their timers on mount", () => {
    store.add("success", "Early")
    vi.advanceTimersByTime(TOAST_DURATION * 2)
    expect(openTitles()).toEqual(["Early"])

    store.mount("bottom")
    vi.advanceTimersByTime(TOAST_DURATION)
    expect(openTitles()).toEqual([])
  })

  it("resolves an unset position to the toaster default", () => {
    store.add("neutral", "Early")
    store.mount("top")
    const [toast] = store.getSnapshot()
    expect(toast && store.positionOf(toast)).toBe("top")
  })
})

describe("mounting", () => {
  it("keeps timers running while any toaster is still mounted", () => {
    const unmountFirst = store.mount("bottom")
    store.mount("bottom")
    unmountFirst()
    store.add("neutral", "Still timed")
    vi.advanceTimersByTime(TOAST_DURATION)
    expect(openTitles()).toEqual([])
  })

  it("stops timers when the last toaster unmounts", () => {
    const unmount = store.mount("bottom")
    store.add("neutral", "Frozen")
    unmount()
    vi.advanceTimersByTime(TOAST_DURATION * 2)
    expect(openTitles()).toEqual(["Frozen"])
  })

  it("stretches every duration by durationScale", () => {
    store.mount("bottom", { durationScale: 2 })
    store.add("neutral", "Slow")
    vi.advanceTimersByTime(TOAST_DURATION * 2 - 1)
    expect(openTitles()).toEqual(["Slow"])
    vi.advanceTimersByTime(1)
    expect(openTitles()).toEqual([])
  })

  it("keeps the elapsed share when the scale changes mid-toast", () => {
    const unmount = store.mount("bottom")
    store.add("neutral", "Rescaled")
    vi.advanceTimersByTime(TOAST_DURATION / 2)
    unmount()
    store.mount("bottom", { durationScale: 2 })
    vi.advanceTimersByTime(TOAST_DURATION - 1)
    expect(openTitles()).toEqual(["Rescaled"])
    vi.advanceTimersByTime(1)
    expect(openTitles()).toEqual([])
  })
})

describe("stacking", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("keeps the newest three per position", () => {
    for (const n of [1, 2, 3, 4, 5]) store.add("neutral", `Toast ${n}`)
    store.add("neutral", "Top", { position: "top" })
    expect(openTitles()).toEqual(["Toast 3", "Toast 4", "Toast 5", "Top"])
  })

  it("shows one at a time when maxVisible is 1, the newest replacing the last", () => {
    const single = createToastStore<Position>("bottom", { maxVisible: 1 })
    single.mount("bottom")
    single.add("neutral", "Old")
    single.add("neutral", "New")
    expect(
      single
        .getSnapshot()
        .filter((t) => !t.closing)
        .map((t) => t.title)
    ).toEqual(["New"])
  })

  it("counts an explicit position equal to the default in the same stack", () => {
    store.add("neutral", "A")
    store.add("neutral", "B", { position: "bottom" })
    store.add("neutral", "C")
    store.add("neutral", "D", { position: "bottom" })
    expect(openTitles()).toEqual(["B", "C", "D"])
  })

  it("trims a buffered stack when the toaster mounts", () => {
    const early = createToastStore<Position>("bottom")
    for (const n of [1, 2, 3, 4]) early.add("neutral", `Toast ${n}`)
    early.mount("bottom")
    expect(
      early
        .getSnapshot()
        .filter((t) => !t.closing)
        .map((t) => t.title)
    ).toEqual(["Toast 2", "Toast 3", "Toast 4"])
  })
})

describe("duplicates", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("replaces the toast with the same id and restarts its timer", () => {
    store.add("info", "Copying", { id: "clip" })
    vi.advanceTimersByTime(TOAST_DURATION - 100)
    const id = store.add("success", "Copied", { id: "clip" })

    expect(id).toBe("clip")
    expect(openTitles()).toEqual(["Copied"])
    vi.advanceTimersByTime(TOAST_DURATION - 1)
    expect(openTitles()).toEqual(["Copied"])
  })

  it("stacks repeated calls without an id", () => {
    const first = store.add("success", "Saved")
    const second = store.add("success", "Saved")
    expect(second).not.toBe(first)
    expect(openTitles()).toEqual(["Saved", "Saved"])
  })

  it("reuses an id while the old toast is still closing", () => {
    store.add("neutral", "Old", { id: "x" })
    store.dismiss("x")
    store.add("neutral", "New", { id: "x" })
    vi.advanceTimersByTime(TOAST_EXIT_DURATION)
    expect(store.getSnapshot().map((t) => t.title)).toEqual(["New"])
  })
})

describe("actions", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("runs the action once and closes the toast", () => {
    const onClick = vi.fn()
    const id = store.add("neutral", "Deleted", {
      action: { label: "Undo", onClick },
    })
    store.runAction(id)
    store.runAction(id)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(openTitles()).toEqual([])
  })

  it("never runs the action after the toast auto-dismisses", () => {
    const onClick = vi.fn()
    const id = store.add("neutral", "Deleted", {
      action: { label: "Undo", onClick },
    })
    vi.advanceTimersByTime(TOAST_DURATION_LONG)
    store.runAction(id)
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe("pause", () => {
  beforeEach(() => {
    store.mount("bottom")
  })

  it("pauses one position and resumes with the remaining time", () => {
    store.add("neutral", "Bottom")
    store.add("neutral", "Top", { position: "top" })
    vi.advanceTimersByTime(1000)
    store.pause("bottom")
    vi.advanceTimersByTime(TOAST_DURATION)
    expect(openTitles()).toEqual(["Bottom"])

    store.resume("bottom")
    vi.advanceTimersByTime(TOAST_DURATION - 1001)
    expect(openTitles()).toEqual(["Bottom"])
    vi.advanceTimersByTime(1)
    expect(openTitles()).toEqual([])
  })

  it("holds a toast added while its position is paused", () => {
    store.pause("bottom")
    store.add("neutral", "Held")
    vi.advanceTimersByTime(TOAST_DURATION * 2)
    expect(openTitles()).toEqual(["Held"])
  })
})

describe("subscribe", () => {
  it("replaces the snapshot on every change", () => {
    const listener = vi.fn()
    store.subscribe(listener)
    const before = store.getSnapshot()
    store.add("neutral", "Changed")
    expect(store.getSnapshot()).not.toBe(before)
    expect(listener).toHaveBeenCalled()
  })
})

describe("layoutDeck", () => {
  it("collapses behind the front toast with a peek, a smaller scale and its height", () => {
    const { slots, extent } = layoutDeck([56, 80, 56], false)
    expect(slots).toEqual([
      { offset: 0, scale: 1, height: 56 },
      { offset: TOAST_DECK.peek, scale: 1 - TOAST_DECK.scaleStep, height: 56 },
      {
        offset: TOAST_DECK.peek * 2,
        scale: 1 - TOAST_DECK.scaleStep * 2,
        height: 56,
      },
    ])
    expect(extent).toBe(56 + TOAST_DECK.peek * 2)
  })

  it("expands into a list with the gap between toasts", () => {
    const { slots, extent } = layoutDeck([56, 80, 56], true)
    expect(slots.map((slot) => slot.offset)).toEqual([
      0,
      56 + TOAST_DECK.gap,
      56 + 80 + TOAST_DECK.gap * 2,
    ])
    expect(slots.map((slot) => slot.height)).toEqual([56, 80, 56])
    expect(extent).toBe(56 + 80 + 56 + TOAST_DECK.gap * 2)
  })

  it("has no extent when empty", () => {
    expect(layoutDeck([], false).extent).toBe(0)
    expect(layoutDeck([], true).extent).toBe(0)
  })
})
