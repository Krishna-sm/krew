import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Typography } from "../typography"
import { Skeleton } from "./skeleton"

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["text", "circular", "rectangular"],
    },
    radius: {
      control: "select",
      options: ["card", "button", "chip", "none"],
    },
  },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

type Shape = { width: number; height: number; round?: boolean }

/**
 * Skeletons are aria-hidden, so they're found by class. Each one shimmers
 * (unless the OS asks for reduced motion) and matches its expected size.
 */
async function expectSkeletons(canvasElement: HTMLElement, shapes: Shape[]) {
  const skeletons = Array.from(
    canvasElement.querySelectorAll<HTMLElement>(".skeleton-shimmer")
  )
  await expect(skeletons).toHaveLength(shapes.length)
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
  for (const [i, skeleton] of skeletons.entries()) {
    const shape = shapes[i]!
    const style = getComputedStyle(skeleton)
    await expect(skeleton).toHaveAttribute("aria-hidden", "true")
    await expect(style.animationName).toBe(
      reduced ? "none" : "skeleton-shimmer"
    )
    const box = skeleton.getBoundingClientRect()
    await expect(box.width).toBeCloseTo(shape.width, 0)
    await expect(box.height).toBeCloseTo(shape.height, 0)
    if (shape.round) {
      await expect(
        parseFloat(style.borderTopLeftRadius)
      ).toBeGreaterThanOrEqual(shape.width / 2)
    }
  }
  return skeletons
}

const widthOf = (el: Element | null | undefined) =>
  (el as HTMLElement).clientWidth -
  parseFloat(getComputedStyle(el as HTMLElement).paddingLeft) -
  parseFloat(getComputedStyle(el as HTMLElement).paddingRight)

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Skeleton Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Skeleton primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 3: Skeleton</code>. It replaces
          ad-hoc loading placeholders with a continuous 1500ms animated shimmer
          loader that strictly respects OS reduced motion settings.
        </Typography>
      </div>

      {/* Core Principles */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Core Principles
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              1. 1500ms Continuous Shimmer
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Smooth linear wave running at a consistent 1.5s loop cycle
              providing immediate perception of active background progress.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Token Calibration
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Base begins at <code>color/border</code> and transitions towards{" "}
              <code>color/bg</code> (Light) or <code>color/surface</code>{" "}
              (Dark). Zero custom hex values.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. Motion Accessibility
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Strictly disables continuous shimmer under{" "}
              <code>prefers-reduced-motion: reduce</code>, displaying a calm
              static placeholder.
            </Typography>
          </div>
        </div>
      </section>

      {/* Variants Gallery */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Variant Gallery
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Text Variant
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Used for single or multi-line copy placeholders.
            </Typography>
            <div className="space-y-2 pt-2">
              <Skeleton variant="text" width="90%" height={16} />
              <Skeleton variant="text" width="70%" height={16} />
              <Skeleton variant="text" width="40%" height={16} />
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Circular Variant
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Used for avatars, icons, and action knobs.
            </Typography>
            <div className="flex items-center gap-3 pt-2">
              <Skeleton variant="circular" width={32} height={32} />
              <Skeleton variant="circular" width={40} height={40} />
              <Skeleton variant="circular" width={48} height={48} />
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Rectangular Variant
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Used for Bento cards, hero punch card, and banner containers.
            </Typography>
            <div className="pt-2">
              <Skeleton variant="rectangular" width="100%" height={80} />
            </div>
          </div>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 1,
        name: "Skeleton Primitive Documentation",
      })
    ).toBeVisible()
    const shimmers = canvasElement.querySelectorAll(".skeleton-shimmer")
    const textRow = widthOf(shimmers[0]?.parentElement)
    const rectRow = widthOf(shimmers[6]?.parentElement)
    await expectSkeletons(canvasElement, [
      { width: textRow * 0.9, height: 16 },
      { width: textRow * 0.7, height: 16 },
      { width: textRow * 0.4, height: 16 },
      { width: 32, height: 32, round: true },
      { width: 40, height: 40, round: true },
      { width: 48, height: 48, round: true },
      { width: rectRow, height: 80 },
    ])
  },
}

export const Default: Story = {
  render: (args) => (
    <div className="p-6">
      <Skeleton {...args} />
    </div>
  ),
  args: {
    variant: "text",
    width: "280px",
    height: "20px",
  },
  play: async ({ canvasElement }) => {
    const [skeleton] = await expectSkeletons(canvasElement, [
      { width: 280, height: 20 },
    ])
    // It's decorative, so assistive tech skips it.
    await expect(skeleton).toHaveAttribute("role", "status")
    await expect(skeleton).toHaveAttribute("aria-hidden", "true")
  },
}

export const AllVariants: Story = {
  render: () => (
    <div className="max-w-md space-y-6 rounded-card border border-border bg-surface p-6">
      <div className="space-y-2">
        <Typography variant="caption-12" color="text-muted">
          Text variant
        </Typography>
        <Skeleton variant="text" width="80%" height={16} />
      </div>

      <div className="space-y-2">
        <Typography variant="caption-12" color="text-muted">
          Circular variant (Avatar 40px)
        </Typography>
        <Skeleton variant="circular" width={40} height={40} />
      </div>

      <div className="space-y-2">
        <Typography variant="caption-12" color="text-muted">
          Rectangular variant (Card 100px)
        </Typography>
        <Skeleton variant="rectangular" width="100%" height={100} />
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Text variant")).toBeVisible()
    const shimmers = canvasElement.querySelectorAll(".skeleton-shimmer")
    await expectSkeletons(canvasElement, [
      { width: widthOf(shimmers[0]?.parentElement) * 0.8, height: 16 },
      { width: 40, height: 40, round: true },
      { width: widthOf(shimmers[2]?.parentElement), height: 100 },
    ])
  },
}

export const CompositeCardSkeleton: Story = {
  render: () => (
    <div className="max-w-md space-y-4 rounded-card border border-border bg-surface p-6">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton variant="circular" width={40} height={40} />
          <div className="space-y-1.5">
            <Skeleton variant="text" width={120} height={14} />
            <Skeleton variant="text" width={80} height={12} />
          </div>
        </div>
        <Skeleton variant="rectangular" width={64} height={24} radius="chip" />
      </div>

      {/* Body Card */}
      <Skeleton variant="rectangular" width="100%" height={100} />

      {/* Footer Text */}
      <div className="space-y-2">
        <Skeleton variant="text" width="95%" height={14} />
        <Skeleton variant="text" width="60%" height={14} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const shimmers = canvasElement.querySelectorAll(".skeleton-shimmer")
    const body = widthOf(shimmers[4]?.parentElement)
    const footer = widthOf(shimmers[5]?.parentElement)
    const [, , , chip, card] = await expectSkeletons(canvasElement, [
      { width: 40, height: 40, round: true },
      { width: 120, height: 14 },
      { width: 80, height: 12 },
      { width: 64, height: 24 },
      { width: body, height: 100 },
      { width: footer * 0.95, height: 14 },
      { width: footer * 0.6, height: 14 },
    ])
    // radius="chip" overrides the rectangular variant's card radius.
    await expect(chip).toHaveClass("rounded-chip")
    await expect(getComputedStyle(chip!).borderTopLeftRadius).not.toBe(
      getComputedStyle(card!).borderTopLeftRadius
    )
  },
}
