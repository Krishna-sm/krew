import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Carousel } from "./carousel"
import { Typography } from "./typography"

const meta = {
  title: "Components/Carousel",
  component: Carousel,
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

const SAMPLE_SLIDES = [
  { title: "Attendance", tint: "bg-module-attendance-soft" },
  { title: "Leave", tint: "bg-module-leave-soft" },
  { title: "Kudos", tint: "bg-module-kudos-soft" },
  { title: "Feedback", tint: "bg-module-feedback-soft" },
] as const

function SampleSlide({ title, tint }: (typeof SAMPLE_SLIDES)[number]) {
  return (
    <View className="px-1">
      <View
        className={`aspect-square w-full items-center justify-center rounded-sheet ${tint}`}
      >
        <Typography variant="heading-20" color="text">
          {title}
        </Typography>
      </View>
    </View>
  )
}

function CarouselDocumentationScreen() {
  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Carousel
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Swipeable pages with optional auto-play. Auto-play pauses while the
          person drags and picks up again when they let go. It loops forward
          from the last slide to the first without scrolling back, and never
          runs with a screen reader or Reduce Motion on. Off-screen slides are
          hidden from screen readers; each dot is a button named “Slide n of
          total”.
        </Typography>
      </View>

      <View className="mb-8 gap-3">
        <Typography variant="heading-20" color="text">
          Auto-play · 3 s
        </Typography>
        <Carousel autoPlayMs={3000} className="gap-3">
          <Carousel.Track>
            {SAMPLE_SLIDES.map((slide) => (
              <SampleSlide key={slide.title} {...slide} />
            ))}
          </Carousel.Track>
          <Carousel.Pagination />
        </Carousel>
      </View>

      <View className="gap-3">
        <Typography variant="heading-20" color="text">
          Manual only
        </Typography>
        <Carousel className="gap-3">
          <Carousel.Track>
            {SAMPLE_SLIDES.map((slide) => (
              <SampleSlide key={slide.title} {...slide} />
            ))}
          </Carousel.Track>
          <Carousel.Pagination />
        </Carousel>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <CarouselDocumentationScreen />,
}
