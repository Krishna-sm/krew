import { springs } from "@krew/tokens"
import {
  assertMinuteStep,
  assertTimeRange,
  clampToRange,
  formatDisplayTime,
  formatTime,
  fromWheelTime,
  hourValueText,
  isTimeInRange,
  MERIDIEMS,
  minuteOptions,
  minuteValueText,
  parseTimeOrThrow,
  pickerStartTime,
  toWheelTime,
  WHEEL_HOURS,
  wrapIndex,
  type ClockTime,
  type TimeRange,
  type WheelTime,
} from "@krew/ui-shared/time"
import * as React from "react"
import { Pressable, View, type AccessibilityActionEvent } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { BottomSheet } from "./bottom-sheet"
import { Button } from "./button"
import { Icon } from "./icon"
import { Typography } from "./typography"

export interface TimePickerProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  minuteStep?: number
  min?: string
  max?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  title?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  className?: string
  testID?: string
}

export const TIME_PICKER_ROW_HEIGHT = 44
const TIME_PICKER_VISIBLE_ROWS = 5
const TIME_PICKER_DRAG_OFFSET = 4
const TIME_PICKER_MOMENTUM_SECONDS = 0.15
const TIME_PICKER_RUBBER_BAND = 0.25

const WHEEL_HEIGHT = TIME_PICKER_ROW_HEIGHT * TIME_PICKER_VISIBLE_ROWS
const CENTER_ROW_TOP = TIME_PICKER_ROW_HEIGHT * 2

const join = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ")

const twoDigits = (value: number) => String(value).padStart(2, "0")

function parseTimeProp(value: string | null | undefined, prop: string) {
  return value === null || value === undefined
    ? null
    : parseTimeOrThrow(value, prop)
}

export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  minuteStep = 1,
  min,
  max,
  placeholder = "Select a time",
  disabled = false,
  invalid = false,
  title = "Time",
  accessibilityLabel,
  accessibilityHint,
  className,
  testID = "time-picker",
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)

  const selected =
    value === undefined
      ? parseTimeProp(uncontrolledValue, "defaultValue")
      : parseTimeProp(value, "value")
  const range: TimeRange = {
    min: parseTimeProp(min, "min"),
    max: parseTimeProp(max, "max"),
  }
  assertTimeRange(range)
  assertMinuteStep(minuteStep)

  const [draft, setDraft] = React.useState<ClockTime>(() =>
    pickerStartTime(selected, range, minuteStep)
  )

  const displayText = selected ? formatDisplayTime(selected) : placeholder

  const openSheet = () => {
    setDraft(pickerStartTime(selected, range, minuteStep))
    setOpen(true)
  }

  const pick = (part: Partial<WheelTime>) =>
    setDraft((current) =>
      clampToRange(
        fromWheelTime({ ...toWheelTime(current), ...part }),
        range,
        minuteStep
      )
    )

  const save = () => {
    const next = formatTime(draft)
    if (value === undefined) setUncontrolledValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={
          accessibilityLabel
            ? `${accessibilityLabel}, ${displayText}`
            : displayText
        }
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={openSheet}
        className={join(
          "relative h-12 min-h-[48px] w-full flex-row items-center gap-2 rounded-button border bg-surface px-4",
          invalid ? "border-status-rejected" : "border-border",
          disabled && "bg-bg opacity-50",
          className
        )}
      >
        <Icon name="Clock" size="sm" color="text-muted" />
        <Typography
          variant="body-14"
          color={selected ? "text" : "text-muted"}
          numberOfLines={1}
          className="flex-1"
        >
          {displayText}
        </Typography>
      </Pressable>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>{title}</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <TimeWheels
            draft={draft}
            range={range}
            minuteStep={minuteStep}
            pick={pick}
          />
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button testID="time-picker-save" className="flex-1" onPress={save}>
            Save
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </>
  )
}
TimePicker.__inputPrimitive = "group" as const

function TimeWheels({
  draft,
  range,
  minuteStep,
  pick,
}: {
  draft: ClockTime
  range: TimeRange
  minuteStep: number
  pick: (part: Partial<WheelTime>) => void
}) {
  const { hour, minute, meridiem } = toWheelTime(draft)
  const minutes = minuteOptions(minuteStep)
  const inRange = (time: WheelTime) => isTimeInRange(fromWheelTime(time), range)

  const hourRows = WHEEL_HOURS.map((option) => ({
    value: option,
    label: twoDigits(option),
    valueText: hourValueText(option),
    disabled: !minutes.some((m) =>
      inRange({ hour: option, minute: m, meridiem })
    ),
  }))
  const minuteRows = minutes.map((option) => ({
    value: option,
    label: twoDigits(option),
    valueText: minuteValueText(option),
    disabled: !inRange({ hour, minute: option, meridiem }),
  }))
  const meridiemRows = MERIDIEMS.map((option) => ({
    value: option,
    label: option,
    valueText: option,
    disabled: !WHEEL_HOURS.some((h) =>
      minutes.some((m) => inRange({ hour: h, minute: m, meridiem: option }))
    ),
  }))

  return (
    <View
      testID="time-picker-wheels"
      className="relative flex-row items-center justify-center gap-2"
    >
      <View
        className="absolute inset-x-0 rounded-button bg-bg"
        style={{ top: CENTER_ROW_TOP, height: TIME_PICKER_ROW_HEIGHT }}
      />
      <Wheel
        testID="time-picker-hour"
        label="Hour"
        loop
        options={hourRows}
        selected={hour}
        onSelect={(next) => pick({ hour: next })}
      />
      <Typography
        variant="heading-20"
        color="text-muted"
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        :
      </Typography>
      <Wheel
        testID="time-picker-minute"
        label="Minute"
        loop
        options={minuteRows}
        selected={minute}
        onSelect={(next) => pick({ minute: next })}
      />
      <Wheel
        testID="time-picker-meridiem"
        label="AM or PM"
        loop={false}
        options={meridiemRows}
        selected={meridiem}
        onSelect={(next) => pick({ meridiem: next })}
      />
    </View>
  )
}

interface WheelOption<T> {
  value: T
  label: string
  valueText: string
  disabled: boolean
}

interface WheelProps<T> {
  testID: string
  label: string
  loop: boolean
  options: readonly WheelOption<T>[]
  selected: T
  onSelect: (value: T) => void
}

function loopDistance(index: number, offset: number, count: number) {
  "worklet"
  const forward = (((index - offset) % count) + count) % count
  return forward > count / 2 ? forward - count : forward
}

function settleRow(row: number, loop: boolean, last: number) {
  "worklet"
  const rounded = Math.round(row)
  return loop ? rounded : Math.min(Math.max(rounded, 0), last)
}

function rubberBand(row: number, last: number) {
  "worklet"
  if (row < 0) return row * TIME_PICKER_RUBBER_BAND
  if (row > last) return last + (row - last) * TIME_PICKER_RUBBER_BAND
  return row
}

function Wheel<T>({
  testID,
  label,
  loop,
  options,
  selected,
  onSelect,
}: WheelProps<T>) {
  const reducedMotion = useReducedMotion()
  const count = options.length
  const last = count - 1
  const selectedIndex = options.findIndex((option) => option.value === selected)
  const offset = useSharedValue(selectedIndex)
  const target = useSharedValue(selectedIndex)
  const dragStart = useSharedValue(selectedIndex)

  const commit = (row: number) => {
    const option = options[wrapIndex(row, count)]
    if (option) onSelect(option.value)
  }

  React.useEffect(() => {
    const settled = wrapIndex(Math.round(target.value), count)
    if (settled === selectedIndex) return
    const row = loop
      ? target.value + loopDistance(selectedIndex, target.value, count)
      : selectedIndex
    target.value = row
    offset.value = reducedMotion ? row : withSpring(row, springs.quick)
  }, [selectedIndex, count, loop, reducedMotion, offset, target])

  const settle = (row: number, velocity: number) => {
    "worklet"
    target.value = row
    offset.value = reducedMotion
      ? row
      : withSpring(row, { ...springs.quick, velocity })
    scheduleOnRN(commit, row)
  }

  const pan = Gesture.Pan()
    .activeOffsetY([-TIME_PICKER_DRAG_OFFSET, TIME_PICKER_DRAG_OFFSET])
    .onStart(() => {
      cancelAnimation(offset)
      dragStart.value = offset.value
    })
    .onUpdate(({ translationY }) => {
      const row = dragStart.value - translationY / TIME_PICKER_ROW_HEIGHT
      offset.value = loop ? row : rubberBand(row, last)
    })
    .onEnd(({ velocityY }) => {
      const velocity = -velocityY / TIME_PICKER_ROW_HEIGHT
      const projected = reducedMotion
        ? offset.value
        : offset.value + velocity * TIME_PICKER_MOMENTUM_SECONDS
      settle(settleRow(projected, loop, last), velocity)
    })

  const tap = Gesture.Tap().onEnd(({ y }) => {
    const rows = Math.floor((y - CENTER_ROW_TOP) / TIME_PICKER_ROW_HEIGHT)
    if (rows === 0) return
    settle(settleRow(Math.round(target.value) + rows, loop, last), 0)
  })

  const step = ({ nativeEvent }: AccessibilityActionEvent) => {
    const delta =
      nativeEvent.actionName === "increment"
        ? 1
        : nativeEvent.actionName === "decrement"
          ? -1
          : 0
    if (delta === 0) return
    const row = selectedIndex + delta
    if (!loop && (row < 0 || row > last)) return
    commit(row)
  }

  const current = options[selectedIndex]

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: current?.valueText }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={step}
        className="w-16 overflow-hidden"
        style={{ height: WHEEL_HEIGHT }}
      >
        {options.map((option, index) => (
          <WheelRow
            key={option.label}
            index={index}
            count={count}
            loop={loop}
            offset={offset}
            top={CENTER_ROW_TOP}
          >
            <Typography
              variant="heading-20"
              color="text-muted"
              className={
                option.disabled ? "line-through opacity-50" : undefined
              }
            >
              {option.label}
            </Typography>
          </WheelRow>
        ))}
        <View
          testID={`${testID}-selection`}
          pointerEvents="none"
          className="absolute inset-x-0 overflow-hidden"
          style={{ top: CENTER_ROW_TOP, height: TIME_PICKER_ROW_HEIGHT }}
        >
          {options.map((option, index) => (
            <WheelRow
              key={option.label}
              index={index}
              count={count}
              loop={loop}
              offset={offset}
              top={0}
            >
              <Typography
                variant="heading-20"
                color={option.disabled ? "text-muted" : "text"}
                className={
                  option.disabled ? "line-through opacity-50" : undefined
                }
              >
                {option.label}
              </Typography>
            </WheelRow>
          ))}
        </View>
      </View>
    </GestureDetector>
  )
}

function WheelRow({
  index,
  count,
  loop,
  offset,
  top,
  children,
}: {
  index: number
  count: number
  loop: boolean
  offset: SharedValue<number>
  top: number
  children: React.ReactNode
}) {
  const style = useAnimatedStyle(() => {
    const distance = loop
      ? loopDistance(index, offset.value, count)
      : index - offset.value
    return {
      transform: [{ translateY: top + distance * TIME_PICKER_ROW_HEIGHT }],
    }
  })
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: TIME_PICKER_ROW_HEIGHT,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  )
}
