import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Button } from "../components/button"
import { Typography } from "../components/typography"
import { ChaiIllustration } from "./chai"
import { CrewRingIllustration } from "./crew-ring"
import { NamasteIllustration } from "./namaste"
import { PostcardIllustration } from "./postcard"

const meta = {
  title: "Illustrations/Welcome",
  component: NamasteIllustration,
} satisfies Meta<typeof NamasteIllustration>

export default meta
type Story = StoryObj<typeof meta>

const ILLUSTRATIONS = [
  {
    name: "Namaste",
    Illustration: NamasteIllustration,
    tint: "bg-brand-soft",
  },
  {
    name: "Crew ring",
    Illustration: CrewRingIllustration,
    tint: "bg-brand-soft",
  },
  {
    name: "Chai break",
    Illustration: ChaiIllustration,
    tint: "bg-accent-orange-soft",
  },
  {
    name: "Postcard",
    Illustration: PostcardIllustration,
    tint: "bg-accent-pink-soft",
  },
] as const

function IllustrationGallery() {
  const [replay, setReplay] = React.useState(0)

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Welcome Illustrations
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Drawn from tokens, so they follow light and dark mode. Stickers and
          the postcard pop in with QuickSpring and a 90ms stagger, the chai
          steam rises in a loop, and the crew slowly orbits the Krew icon.
          Reduce Motion shows everything at rest.
        </Typography>
      </View>

      <Button
        variant="secondary"
        size="sm"
        onPress={() => setReplay((n) => n + 1)}
        className="mb-6 self-start"
      >
        <Button.Icon name="ArrowsClockwise" />
        <Button.Label>Replay animations</Button.Label>
      </Button>

      <View className="gap-8">
        {ILLUSTRATIONS.map(({ name, Illustration, tint }) => (
          <View key={name} className="gap-2">
            <Typography variant="heading-20" color="text">
              {name}
            </Typography>
            <View className={`h-[330px] overflow-hidden rounded-sheet ${tint}`}>
              <Illustration key={replay} />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <IllustrationGallery />,
}
