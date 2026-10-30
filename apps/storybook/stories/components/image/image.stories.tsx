import type { ImageRadius } from "@krew/ui-shared/image"
import { Button } from "@krew/ui/components/button"
import {
  Image,
  ImageProvider,
  type ImageComponentProps,
} from "@krew/ui/components/image"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { BROKEN_SRC, DOCUMENT, LANDSCAPE, scene } from "./image-fixtures"

function NeverLoads({ className }: ImageComponentProps) {
  return <div className={className} />
}

const meta = {
  title: "Components/Image",
  component: Image,
  parameters: {
    layout: "padded",
  },
  args: {
    src: LANDSCAPE,
    alt: "Team offsite, Goa",
    width: 320,
    height: 180,
    radius: "card",
    fit: "cover",
  },
  argTypes: {
    fit: { control: "select", options: ["cover", "contain"] },
    radius: {
      control: "select",
      options: ["none", "button", "card", "sheet", "chip"],
    },
  },
} satisfies Meta<typeof Image>

export default meta
type Story = StoryObj<typeof meta>

function Labeled({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      {children}
      <Typography variant="caption-12" color="text-muted">
        {label}
      </Typography>
    </div>
  )
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")
    await expect(img).toHaveAttribute("loading", "lazy")
    await waitFor(() => expect(img?.className).toContain("opacity-100"))
  },
}

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      <Labeled label="Loading">
        <ImageProvider component={NeverLoads}>
          <Image
            src={LANDSCAPE}
            alt="Loading photo"
            width={200}
            height={120}
            radius="card"
            testID="state-loading"
          />
        </ImageProvider>
      </Labeled>
      <Labeled label="Loaded">
        <Image
          src={LANDSCAPE}
          alt="Loaded photo"
          width={200}
          height={120}
          radius="card"
          testID="state-loaded"
        />
      </Labeled>
      <Labeled label="Error">
        <Image
          src={BROKEN_SRC}
          alt="Broken photo"
          width={200}
          height={120}
          radius="card"
          testID="state-error"
        />
      </Labeled>
      <Labeled label="Empty src">
        <Image
          src={null}
          alt="No photo"
          width={200}
          height={120}
          radius="card"
          testID="state-empty"
        />
      </Labeled>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    const loading = canvas.getByTestId("state-loading")
    await expect(loading.querySelector(".skeleton-shimmer")).not.toBeNull()

    await waitFor(() =>
      expect(
        canvas.getByTestId("state-loaded").querySelector("img")?.className
      ).toContain("opacity-100")
    )
    await waitFor(() =>
      expect(
        canvas.getByLabelText("Broken photo (failed to load)")
      ).toBeVisible()
    )
    await expect(
      canvas.getByLabelText("No photo (failed to load)")
    ).toBeVisible()
    await expect(
      canvas.getByTestId("state-empty").querySelector("img")
    ).toBeNull()
  },
}

export const CustomSlots: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      <Labeled label="Custom placeholder">
        <ImageProvider component={NeverLoads}>
          <Image
            src={DOCUMENT}
            alt="Medical certificate"
            aspectRatio={3 / 4}
            width={180}
            radius="card"
            placeholder={
              <div className="flex size-full flex-col gap-2 bg-surface p-4">
                <Skeleton variant="text" width="70%" />
                <Skeleton variant="text" />
                <Skeleton variant="text" width="40%" />
              </div>
            }
          />
        </ImageProvider>
      </Labeled>
      <Labeled label="errorFallback with retry">
        <Image
          src={BROKEN_SRC}
          alt="Medical certificate"
          aspectRatio={3 / 4}
          width={180}
          radius="card"
          testID="retry-image"
          errorFallback={({ retry }) => (
            <Button variant="secondary" size="sm" onClick={retry}>
              Retry
            </Button>
          )}
        />
      </Labeled>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const retry = await canvas.findByRole("button", { name: "Retry" })
    await expect(
      canvas.getByRole("group", {
        name: "Medical certificate (failed to load)",
      })
    ).toContainElement(retry)

    await userEvent.click(retry)
    await expect(
      canvas.getByTestId("retry-image").querySelector("img")
    ).not.toBeNull()
    await canvas.findByRole("button", { name: "Retry" })
  },
}

const RADII: ImageRadius[] = ["none", "button", "card", "sheet", "chip"]

export const Layout: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-6">
        <Labeled label="width + height">
          <Image src={LANDSCAPE} alt="Fixed size" width={160} height={90} />
        </Labeled>
        <div className="w-60">
          <Labeled label="aspectRatio 16 / 9, full width">
            <Image src={LANDSCAPE} alt="Aspect ratio" aspectRatio={16 / 9} />
          </Labeled>
        </div>
        <Labeled label="fill, inside a sized parent">
          <div className="relative h-24 w-40">
            <Image src={LANDSCAPE} alt="Fill" fill />
          </div>
        </Labeled>
      </div>
      <div className="flex flex-wrap gap-6">
        <Labeled label='fit="cover"'>
          <Image
            src={DOCUMENT}
            alt="Cover"
            width={160}
            height={90}
            fit="cover"
            className="bg-surface"
          />
        </Labeled>
        <Labeled label='fit="contain"'>
          <Image
            src={DOCUMENT}
            alt="Contain"
            width={160}
            height={90}
            fit="contain"
            className="bg-surface"
          />
        </Labeled>
      </div>
      <div className="flex flex-wrap gap-6">
        {RADII.map((radius) => (
          <Labeled key={radius} label={`radius="${radius}"`}>
            <Image
              src={scene(2, 96, 96)}
              alt={`Radius ${radius}`}
              width={96}
              height={96}
              radius={radius}
            />
          </Labeled>
        ))}
      </div>
    </div>
  ),
}

export const LazyList: Story = {
  render: () => (
    <div
      role="region"
      aria-label="Photos"
      tabIndex={0}
      className="h-[480px] w-80 space-y-3 overflow-y-auto rounded-card border border-border bg-surface p-3 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
      data-testid="lazy-list"
    >
      {Array.from({ length: 50 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Image
            src={scene(index, 160, 90)}
            alt={`Photo ${index + 1}`}
            width={96}
            height={54}
            radius="button"
          />
          <Typography variant="body-14" color="text">
            Photo {index + 1}
          </Typography>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const images = within(canvasElement)
      .getByTestId("lazy-list")
      .querySelectorAll("img")
    await expect(images).toHaveLength(50)
    for (const img of images)
      await expect(img).toHaveAttribute("loading", "lazy")
  },
}
