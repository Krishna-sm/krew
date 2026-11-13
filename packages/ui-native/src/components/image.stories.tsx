import type { ImageRadius } from "@krew/ui-shared/image"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { FlatList, ScrollView, View } from "react-native"

import { Button } from "./button"
import { Image } from "./image"
import { Skeleton } from "./skeleton"
import { Typography } from "./typography"

const photo = (seed: string, width = 640, height = 360) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`

const BROKEN_SRC = "https://krew.invalid/missing.jpg"

const meta = {
  title: "Components/Image",
  component: Image,
  args: {
    src: photo("krew-offsite"),
    alt: "Team offsite, Goa",
    width: 320,
    height: 180,
    radius: "card",
    fit: "cover",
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
    <View className="gap-2">
      {children}
      <Typography variant="caption-12" color="text-muted">
        {label}
      </Typography>
    </View>
  )
}

export const Default: Story = {}

function StatesScreen() {
  const [attempt, setAttempt] = React.useState(0)

  return (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-6">
      <Labeled label="Loading, then loaded (Replay fetches a fresh copy)">
        <Image
          src={`${photo("krew-states", 1200, 675)}?attempt=${attempt}`}
          alt="Team lunch"
          aspectRatio={16 / 9}
          radius="card"
        />
      </Labeled>
      <Button
        variant="secondary"
        size="sm"
        onPress={() => setAttempt((n) => n + 1)}
      >
        Replay
      </Button>
      <Labeled label="Error">
        <Image
          src={BROKEN_SRC}
          alt="Broken photo"
          width={200}
          height={120}
          radius="card"
        />
      </Labeled>
      <Labeled label="Empty src: error, no request">
        <Image
          src={null}
          alt="No photo"
          width={200}
          height={120}
          radius="card"
        />
      </Labeled>
    </ScrollView>
  )
}

export const States: Story = {
  render: () => <StatesScreen />,
}

export const CustomSlots: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-6">
      <Labeled label="Custom placeholder">
        <Image
          src={photo("krew-certificate", 600, 800)}
          alt="Medical certificate"
          aspectRatio={3 / 4}
          width={180}
          radius="card"
          placeholder={
            <View className="h-full w-full gap-2 bg-surface p-4">
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="text" />
              <Skeleton variant="text" width="40%" />
            </View>
          }
        />
      </Labeled>
      <Labeled label="errorFallback with retry">
        <Image
          src={BROKEN_SRC}
          alt="Medical certificate"
          aspectRatio={3 / 4}
          width={180}
          radius="card"
          errorFallback={({ retry }) => (
            <Button variant="secondary" size="sm" onPress={retry}>
              Retry
            </Button>
          )}
        />
      </Labeled>
    </ScrollView>
  ),
}

const RADII: ImageRadius[] = ["none", "button", "card", "sheet", "chip"]

export const Layout: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-6">
      <Labeled label="width + height">
        <Image
          src={photo("krew-fixed")}
          alt="Fixed size"
          width={160}
          height={90}
        />
      </Labeled>
      <Labeled label="aspectRatio 16 / 9, full width">
        <Image
          src={photo("krew-aspect")}
          alt="Aspect ratio"
          aspectRatio={16 / 9}
        />
      </Labeled>
      <Labeled label="fill, inside a sized parent">
        <View className="relative h-24 w-40">
          <Image src={photo("krew-fill")} alt="Fill" fill />
        </View>
      </Labeled>
      <View className="flex-row gap-4">
        <Labeled label='fit="cover"'>
          <Image
            src={photo("krew-doc", 300, 400)}
            alt="Cover"
            width={140}
            height={90}
            fit="cover"
            className="bg-surface"
          />
        </Labeled>
        <Labeled label='fit="contain"'>
          <Image
            src={photo("krew-doc", 300, 400)}
            alt="Contain"
            width={140}
            height={90}
            fit="contain"
            className="bg-surface"
          />
        </Labeled>
      </View>
      <View className="flex-row flex-wrap gap-4">
        {RADII.map((radius) => (
          <Labeled key={radius} label={radius}>
            <Image
              src={photo("krew-radius", 192, 192)}
              alt={`Radius ${radius}`}
              width={64}
              height={64}
              radius={radius}
            />
          </Labeled>
        ))}
      </View>
    </ScrollView>
  ),
}

const ROWS = Array.from({ length: 50 }, (_, index) => ({
  id: `photo-${index + 1}`,
  title: `Photo ${index + 1}`,
}))

export const LazyList: Story = {
  render: () => (
    <FlatList
      className="flex-1 bg-bg"
      contentContainerClassName="gap-3 p-4"
      data={ROWS}
      keyExtractor={(row) => row.id}
      renderItem={({ item }) => (
        <View className="flex-row items-center gap-3">
          <Image
            src={photo(item.id, 192, 108)}
            alt={item.title}
            width={96}
            height={54}
            radius="button"
            recyclingKey={item.id}
          />
          <Typography variant="body-14" color="text">
            {item.title}
          </Typography>
        </View>
      )}
    />
  ),
}

function DocumentationScreen() {
  const rules = [
    [
      "Give every image a box: width + height, aspectRatio or fill",
      "Let the image size itself and shift the layout",
    ],
    [
      "Write alt that says what the image shows",
      "Repeat the caption or file name in alt",
    ],
    [
      'Pass alt="" when nearby text already says it',
      "Have the same thing announced twice",
    ],
    [
      "Put a real Button in errorFallback to retry",
      "Make the whole image pressable to retry",
    ],
    [
      "Pass recyclingKey in FlatList rows",
      "Let a recycled row flash the previous image",
    ],
    ["Use priority for the visible hero only", "Mark every image priority"],
  ]

  return (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-4">
      <Typography variant="display-28" color="text">
        Image
      </Typography>
      <Typography variant="body-14" color="text-muted">
        The only way to render an image, through expo-image. The image stays
        mounted while it loads, the placeholder and error view sit on top, and
        it fades in over 150ms unless Reduce Motion is on.
      </Typography>
      <Typography variant="body-14" color="text-muted">
        React Native has no viewport-based lazy loading. Off-screen rows are
        handled by FlatList virtualization; priority=&quot;low&quot; is the
        default, and priority raises it for the visible hero.
      </Typography>
      <View className="overflow-hidden rounded-card border border-border">
        <View className="flex-row bg-surface">
          <Typography
            variant="body-14-medium"
            color="status-approved"
            className="flex-1 p-3"
          >
            Do
          </Typography>
          <Typography
            variant="body-14-medium"
            color="status-rejected"
            className="flex-1 p-3"
          >
            Don&apos;t
          </Typography>
        </View>
        {rules.map(([good, bad]) => (
          <View key={good} className="flex-row border-t border-border">
            <Typography
              variant="caption-12"
              color="text"
              className="flex-1 p-3"
            >
              {good}
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="flex-1 p-3"
            >
              {bad}
            </Typography>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <DocumentationScreen />,
}
