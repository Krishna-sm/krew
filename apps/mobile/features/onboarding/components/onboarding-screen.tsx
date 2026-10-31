import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Carousel } from "@krew/ui-native/components/carousel"
import { Typography } from "@krew/ui-native/components/typography"
import {
  ChaiIllustration,
  CrewRingIllustration,
  NamasteIllustration,
  PostcardIllustration,
} from "@krew/ui-native/illustration"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BRAND } from "../../../lib/brand"
import type { OnboardingScreenProps, OnboardingSlide } from "../types"

export const ONBOARDING_AUTO_PLAY_MS = 4000

export const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    key: "namaste",
    title: "Hello, and welcome",
    body: "Krew is where your team shows up every day. We’re glad you’re here.",
    tintClassName: "bg-brand-soft",
    Illustration: NamasteIllustration,
  },
  {
    key: "crew",
    title: "You’re part of the krew",
    body: "Work feels better together. Your people are all in one place.",
    tintClassName: "bg-brand-soft",
    Illustration: CrewRingIllustration,
  },
  {
    key: "chai",
    title: "Pull up a chair",
    body: "Every good team runs on chai and good people. Welcome to yours.",
    tintClassName: "bg-accent-orange-soft",
    Illustration: ChaiIllustration,
  },
  {
    key: "postcard",
    title: "A little note for you",
    body: "Before you sign in, your team wanted to say something.",
    tintClassName: "bg-accent-pink-soft",
    Illustration: PostcardIllustration,
  },
]

function Slide({ title, body, tintClassName, Illustration }: OnboardingSlide) {
  return (
    <View className="gap-5" accessible accessibilityLabel={`${title}. ${body}`}>
      <View
        className={`aspect-square w-full overflow-hidden rounded-sheet ${tintClassName}`}
      >
        <Illustration />
      </View>
      <View className="gap-1">
        <Typography variant="display-28" color="text">
          {title}
        </Typography>
        <Typography variant="body-14" color="text-muted">
          {body}
        </Typography>
      </View>
    </View>
  )
}

export function OnboardingScreen({
  onContinue,
  autoPlayMs = ONBOARDING_AUTO_PLAY_MS,
}: OnboardingScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  return (
    <View
      testID="onboarding-screen"
      className="flex-1 gap-4 bg-bg px-4"
      style={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}
    >
      <View className="flex-row items-end">
        <Typography variant="heading-20" color="text">
          {BRAND.name.toLowerCase()}
        </Typography>
        <View className="mb-1.5 ml-0.5 h-1.5 w-1.5 rounded-full bg-brand" />
      </View>

      <Carousel autoPlayMs={autoPlayMs} className="flex-1 gap-4">
        <Carousel.Track>
          {ONBOARDING_SLIDES.map(({ key, ...slide }) => (
            <Slide key={key} {...slide} />
          ))}
        </Carousel.Track>
        <Carousel.Pagination />
      </Carousel>

      <Button variant="primary" size="lg" onPress={onContinue}>
        <Button.Label>{t("auth.actions.signIn")}</Button.Label>
      </Button>
    </View>
  )
}
