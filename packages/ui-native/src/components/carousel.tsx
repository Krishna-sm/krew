import * as React from "react"
import {
  Animated,
  Easing,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native"
import {
  useReducedMotion,
  useScreenReaderEnabled,
} from "../utils/use-accessibility"

export function nextIndex(index: number, count: number): number {
  return count === 0 ? 0 : (index + 1) % count
}

export function slideFromOffset(
  offsetX: number,
  width: number,
  count: number
): number {
  if (width <= 0 || count === 0) return 0
  return Math.max(0, Math.round(offsetX / width)) % count
}

export function scrollPage(from: number, to: number, count: number): number {
  return count > 1 && from === count - 1 && to === 0 ? count : to
}

export function loopedOffset(
  offsetX: number,
  width: number,
  count: number
): number | null {
  const loopStart = count * width
  return count > 1 && width > 0 && offsetX >= loopStart - 0.5
    ? offsetX - loopStart
    : null
}

export interface AutoPlayState {
  autoPlayMs?: number
  count: number
  dragging: boolean
  reducedMotion: boolean
  screenReader: boolean
}

export function isAutoPlaying({
  autoPlayMs,
  count,
  dragging,
  reducedMotion,
  screenReader,
}: AutoPlayState): boolean {
  return (
    autoPlayMs !== undefined &&
    count > 1 &&
    !dragging &&
    !reducedMotion &&
    !screenReader
  )
}

interface CarouselContextValue {
  index: number
  count: number
  autoPlaying: boolean
  autoPlayMs: number
  animate: boolean
  setCount: (count: number) => void
  setDragging: (dragging: boolean) => void
  goTo: (index: number) => void
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarouselContext(): CarouselContextValue {
  const context = React.useContext(CarouselContext)
  if (!context) {
    throw new Error(
      "[Carousel] Subcomponents must be used within a <Carousel>."
    )
  }
  return context
}

export interface CarouselProps {
  autoPlayMs?: number
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
  children?: React.ReactNode
}

function CarouselRoot({
  autoPlayMs,
  className,
  style,
  testID = "carousel",
  children,
}: CarouselProps) {
  const [index, setIndex] = React.useState(0)
  const [count, setCount] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const reducedMotion = useReducedMotion()
  const screenReader = useScreenReaderEnabled()
  const autoPlaying = isAutoPlaying({
    autoPlayMs,
    count,
    dragging,
    reducedMotion,
    screenReader,
  })

  React.useEffect(() => {
    if (!autoPlaying || autoPlayMs === undefined) return
    const timer = setTimeout(
      () => setIndex((current) => nextIndex(current, count)),
      autoPlayMs
    )
    return () => clearTimeout(timer)
  }, [autoPlayMs, autoPlaying, count, index])

  const value: CarouselContextValue = {
    index,
    count,
    autoPlaying,
    autoPlayMs: autoPlayMs ?? 0,
    animate: !reducedMotion,
    setCount,
    setDragging,
    goTo: setIndex,
  }

  return (
    <CarouselContext.Provider value={value}>
      <View testID={testID} className={className} style={style}>
        {children}
      </View>
    </CarouselContext.Provider>
  )
}

export interface CarouselTrackProps {
  className?: string
  style?: StyleProp<ViewStyle>
  children?: React.ReactNode
}

function CarouselTrack({ className, style, children }: CarouselTrackProps) {
  const { index, animate, setCount, setDragging, goTo } = useCarouselContext()
  const scrollRef = React.useRef<ScrollViewInstance>(null)
  const shownRef = React.useRef(index)
  const [width, setWidth] = React.useState(0)
  const slides = React.Children.toArray(children)
  const count = slides.length
  const pages = count > 1 ? [...slides, slides[0]] : slides

  React.useEffect(() => {
    setCount(count)
  }, [count, setCount])

  React.useEffect(() => {
    if (width <= 0) return
    const page = animate ? scrollPage(shownRef.current, index, count) : index
    shownRef.current = index
    scrollRef.current?.scrollTo({ x: page * width, animated: animate })
  }, [animate, count, index, width])

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const looped = loopedOffset(event.nativeEvent.contentOffset.x, width, count)
    if (looped !== null) {
      scrollRef.current?.scrollTo({ x: looped, animated: false })
    }
  }

  const onSettle = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const settled = slideFromOffset(
      event.nativeEvent.contentOffset.x,
      width,
      count
    )
    shownRef.current = settled
    goTo(settled)
  }

  return (
    <View
      className={["flex-1", className].filter(Boolean).join(" ")}
      style={style}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <ScrollView
        ref={scrollRef}
        testID="carousel-track"
        horizontal
        pagingEnabled
        decelerationRate="fast"
        disableIntervalMomentum
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onScrollBeginDrag={() => setDragging(true)}
        onScrollEndDrag={() => setDragging(false)}
        onMomentumScrollEnd={onSettle}
      >
        {pages.map((slide, i) => {
          const visible = i === index
          return (
            <View
              key={i}
              testID={i < count ? "carousel-slide" : "carousel-loop-slide"}
              style={{ width }}
              accessibilityElementsHidden={!visible}
              importantForAccessibility={
                visible ? "auto" : "no-hide-descendants"
              }
            >
              {slide}
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

function ProgressFill({
  index,
  durationMs,
}: {
  index: number
  durationMs: number
}) {
  const fill = React.useRef(new Animated.Value(0)).current

  React.useEffect(() => {
    fill.setValue(0)
    const animation = Animated.timing(fill, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    })
    animation.start()
    return () => animation.stop()
  }, [durationMs, fill, index])

  return (
    <Animated.View
      className="h-full w-full bg-brand-strong"
      style={{ transformOrigin: "left", transform: [{ scaleX: fill }] }}
    />
  )
}

export interface CarouselPaginationProps {
  className?: string
}

function CarouselPagination({ className }: CarouselPaginationProps) {
  const { index, count, autoPlaying, autoPlayMs, goTo } = useCarouselContext()

  return (
    <View
      testID="carousel-pagination"
      className={["flex-row justify-center gap-1.5", className]
        .filter(Boolean)
        .join(" ")}
    >
      {Array.from({ length: count }, (_, i) => {
        const active = i === index
        return (
          <Pressable
            key={i}
            testID="carousel-dot"
            accessibilityRole="button"
            accessibilityLabel={`Slide ${i + 1} of ${count}`}
            accessibilityState={{ selected: active }}
            hitSlop={10}
            onPress={() => goTo(i)}
            className={`h-2 overflow-hidden rounded-full ${
              active ? "w-6 bg-border" : "w-2 bg-border"
            }`}
          >
            {active &&
              (autoPlaying ? (
                <ProgressFill index={index} durationMs={autoPlayMs} />
              ) : (
                <View className="h-full w-full bg-brand-strong" />
              ))}
          </Pressable>
        )
      })}
    </View>
  )
}

export type CarouselComponent = typeof CarouselRoot & {
  Track: (props: CarouselTrackProps) => React.ReactElement | null
  Pagination: (props: CarouselPaginationProps) => React.ReactElement | null
}

export const Carousel: CarouselComponent = Object.assign(CarouselRoot, {
  Track: CarouselTrack,
  Pagination: CarouselPagination,
})
