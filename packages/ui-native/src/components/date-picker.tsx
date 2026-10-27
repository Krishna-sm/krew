import { springs } from "@krew/tokens"
import {
  buildMonthGrid,
  canShowMonth,
  createPickerReducer,
  dayAccessibleName,
  formatIsoDate,
  formatMonthYear,
  formatShortDate,
  initialPickerState,
  isDayDisabled,
  isMonthDisabled,
  isSameDate,
  isYearBlockDisabled,
  isYearDisabled,
  localToday,
  MONTH_NAMES,
  parseIsoDate,
  weekdayHeader,
  YEAR_BLOCK_SIZE,
  yearBlock,
  type CalendarDate,
  type DateConstraints,
  type PickerEvent,
  type PickerState,
  type WeekStart,
  type YearMonth,
} from "@krew/ui-shared/calendar"
import * as React from "react"
import { Pressable, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { BottomSheet } from "./bottom-sheet"
import { Button } from "./button"
import { Icon } from "./icon"
import { Typography } from "./typography"

export interface DatePickerProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  min?: string
  max?: string
  isDateDisabled?: (date: string) => boolean
  weekStartsOn?: WeekStart
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  title?: string
  today?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  className?: string
  testID?: string
}

export const DATE_PICKER_SWIPE_DISTANCE = 48
export const DATE_PICKER_SWIPE_VELOCITY = 500
export const DATE_PICKER_SLIDE_OUT_MS = 180
export const DATE_PICKER_RUBBER_BAND = 0.25

interface MonthSlide {
  offset: SharedValue<number>
  width: SharedValue<number>
  reducedMotion: boolean
  go: (direction: -1 | 1) => void
}

function useMonthSlide(
  showMonth: (direction: -1 | 1) => void,
  visible: YearMonth
): MonthSlide {
  const reducedMotion = useReducedMotion()
  const offset = useSharedValue(0)
  const width = useSharedValue(0)
  const entering = React.useRef<-1 | 0 | 1>(0)

  React.useLayoutEffect(() => {
    const direction = entering.current
    if (direction === 0) return
    entering.current = 0
    offset.value = direction * width.value
    offset.value = withSpring(0, springs.fluid)
  }, [visible.year, visible.month, offset, width])

  const commit = (direction: -1 | 1) => {
    entering.current = reducedMotion ? 0 : direction
    if (reducedMotion) offset.value = 0
    showMonth(direction)
  }

  const go = (direction: -1 | 1) => {
    if (reducedMotion || width.value === 0) {
      commit(direction)
      return
    }
    offset.value = withTiming(
      -direction * width.value,
      { duration: DATE_PICKER_SLIDE_OUT_MS, easing: Easing.out(Easing.quad) },
      (finished) => {
        if (finished) scheduleOnRN(commit, direction)
      }
    )
  }

  return { offset, width, reducedMotion, go }
}

function parseDateProp(name: string, value: string | null | undefined) {
  if (value === null || value === undefined) return null
  const date = parseIsoDate(value)
  if (!date) {
    throw new Error(`[DatePicker] ${name} "${value}" is not a YYYY-MM-DD date`)
  }
  return date
}

const join = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ")

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn = 1,
  placeholder = "Select a date",
  disabled = false,
  invalid = false,
  title = "Date",
  today,
  accessibilityLabel,
  accessibilityHint,
  className,
  testID = "date-picker",
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)

  const selected = parseDateProp(
    "value",
    value === undefined ? uncontrolledValue : value
  )
  const constraints: DateConstraints = {
    min: parseDateProp("min", min),
    max: parseDateProp("max", max),
    isDateDisabled,
  }
  const todayDate = parseDateProp("today", today) ?? localToday(new Date())

  const [picker, setPicker] = React.useState<PickerState>(() =>
    initialPickerState(selected, todayDate, constraints)
  )
  const dispatch = (event: PickerEvent) =>
    setPicker((state) => createPickerReducer(constraints)(state, event))

  const slide = useMonthSlide(
    (offset) => dispatch({ type: "showMonth", offset }),
    picker.visible
  )

  const displayText = selected ? formatShortDate(selected) : placeholder

  const openSheet = () => {
    setPicker(initialPickerState(selected, todayDate, constraints))
    setOpen(true)
  }

  const save = () => {
    if (!picker.draft) return
    const iso = formatIsoDate(picker.draft)
    if (value === undefined) setUncontrolledValue(iso)
    onValueChange?.(iso)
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
        <Icon name="CalendarBlank" size="sm" color="text-muted" />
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
          <PickerHeader
            state={picker}
            dispatch={dispatch}
            constraints={constraints}
            slide={slide}
          />
          {picker.view === "day" && (
            <DayGrid
              state={picker}
              dispatch={dispatch}
              constraints={constraints}
              today={todayDate}
              weekStartsOn={weekStartsOn}
              slide={slide}
            />
          )}
          {picker.view === "month" && (
            <MonthGrid
              state={picker}
              dispatch={dispatch}
              constraints={constraints}
            />
          )}
          {picker.view === "year" && (
            <YearGrid
              state={picker}
              dispatch={dispatch}
              constraints={constraints}
            />
          )}
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            testID="date-picker-save"
            className="flex-1"
            disabled={!picker.draft}
            onPress={save}
          >
            Save
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </>
  )
}
DatePicker.__inputPrimitive = "group" as const

interface ViewProps<V extends PickerState["view"]> {
  state: Extract<PickerState, { view: V }>
  dispatch: (event: PickerEvent) => void
  constraints: DateConstraints
}

function ArrowButton({
  direction,
  label,
  disabled,
  onPress,
}: {
  direction: "previous" | "next"
  label: string
  disabled: boolean
  onPress: () => void
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      testID={`date-picker-${direction}`}
    >
      <Button.Icon
        name={direction === "previous" ? "CaretLeft" : "CaretRight"}
        color="text"
      />
    </Button>
  )
}

function HeaderLabel({
  label,
  accessibilityLabel,
  onPress,
  testID,
}: {
  label: string
  accessibilityLabel: string
  onPress: () => void
  testID: string
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="min-h-11 flex-row items-center gap-1 rounded-button px-2"
    >
      <Typography variant="body-14-medium" color="text">
        {label}
      </Typography>
      <Icon name="CaretDown" size="sm" color="text" />
    </Pressable>
  )
}

function PickerHeader({
  state,
  dispatch,
  constraints,
  slide,
}: ViewProps<PickerState["view"]> & { slide: MonthSlide }) {
  const { year, month } = state.visible
  const yearLabel = (
    <HeaderLabel
      testID="date-picker-year"
      label={String(year)}
      accessibilityLabel={`${year}, choose year`}
      onPress={() => dispatch({ type: "openYears" })}
    />
  )

  if (state.view === "year") {
    const block = yearBlock(state.blockCenter)
    return (
      <View className="mb-3 flex-row items-center justify-between">
        <ArrowButton
          direction="previous"
          label="Previous years"
          disabled={isYearBlockDisabled(
            state.blockCenter - YEAR_BLOCK_SIZE,
            constraints
          )}
          onPress={() => dispatch({ type: "showYearBlock", offset: -1 })}
        />
        <Typography variant="subhead-16" color="text">
          {`${block[0]} – ${block[block.length - 1]}`}
        </Typography>
        <ArrowButton
          direction="next"
          label="Next years"
          disabled={isYearBlockDisabled(
            state.blockCenter + YEAR_BLOCK_SIZE,
            constraints
          )}
          onPress={() => dispatch({ type: "showYearBlock", offset: 1 })}
        />
      </View>
    )
  }

  if (state.view === "month") {
    return <View className="mb-3 items-center">{yearLabel}</View>
  }

  const monthName = MONTH_NAMES[month - 1] ?? ""
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <ArrowButton
        direction="previous"
        label="Previous month"
        disabled={!canShowMonth(state.visible, -1, constraints)}
        onPress={() => slide.go(-1)}
      />
      <View className="flex-row items-center">
        <HeaderLabel
          testID="date-picker-month"
          label={monthName}
          accessibilityLabel={`${monthName}, choose month`}
          onPress={() => dispatch({ type: "openMonths" })}
        />
        {yearLabel}
      </View>
      <ArrowButton
        direction="next"
        label="Next month"
        disabled={!canShowMonth(state.visible, 1, constraints)}
        onPress={() => slide.go(1)}
      />
    </View>
  )
}

function DayGrid({
  state,
  dispatch,
  constraints,
  today,
  weekStartsOn,
  slide,
}: ViewProps<"day"> & {
  today: CalendarDate
  weekStartsOn: WeekStart
  slide: MonthSlide
}) {
  const { offset, width, reducedMotion, go } = slide
  const canPrevious = canShowMonth(state.visible, -1, constraints)
  const canNext = canShowMonth(state.visible, 1, constraints)

  const swipe = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate(({ translationX }) => {
      if (reducedMotion) return
      const blocked = translationX < 0 ? !canNext : !canPrevious
      offset.value = blocked
        ? translationX * DATE_PICKER_RUBBER_BAND
        : translationX
    })
    .onEnd(({ translationX, velocityX }) => {
      const direction: -1 | 1 = translationX < 0 ? 1 : -1
      const swiped =
        Math.abs(translationX) >= DATE_PICKER_SWIPE_DISTANCE ||
        Math.abs(velocityX) >= DATE_PICKER_SWIPE_VELOCITY
      if (!swiped || !(direction === 1 ? canNext : canPrevious)) {
        offset.value = withSpring(0, springs.quick)
        return
      }
      scheduleOnRN(go, direction)
    })

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }))

  return (
    <GestureDetector gesture={swipe}>
      <View
        testID="date-picker-grid"
        accessibilityLabel={formatMonthYear(state.visible)}
        className="gap-1"
      >
        <View
          className="flex-row"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {weekdayHeader(weekStartsOn).map((weekday) => (
            <View
              key={weekday.name}
              className="h-8 flex-1 items-center justify-center"
            >
              <Typography variant="caption-12-medium" color="text-muted">
                {weekday.short}
              </Typography>
            </View>
          ))}
        </View>
        <View
          testID="date-picker-weeks"
          className="overflow-hidden"
          onLayout={(event) => {
            width.value = event.nativeEvent.layout.width
          }}
        >
          <Animated.View style={slideStyle}>
            <View className="gap-1">
              {buildMonthGrid(state.visible, weekStartsOn).map((week) => (
                <View
                  key={formatIsoDate(week[0]?.date ?? state.focused)}
                  className="flex-row"
                >
                  {week.map((cell) => {
                    const iso = formatIsoDate(cell.date)
                    const isDisabled = isDayDisabled(
                      cell.date,
                      constraints,
                      iso
                    )
                    const isSelected = isSameDate(cell.date, state.draft)
                    const isToday = isSameDate(cell.date, today)
                    return (
                      <Pressable
                        key={iso}
                        testID={`date-picker-day-${iso}`}
                        accessibilityRole="button"
                        accessibilityLabel={dayAccessibleName(cell.date, {
                          today: isToday,
                          selected: isSelected,
                          disabled: isDisabled,
                        })}
                        accessibilityState={{
                          selected: isSelected,
                          disabled: isDisabled,
                        }}
                        disabled={isDisabled}
                        onPress={() =>
                          dispatch({
                            type: "selectDay",
                            date: cell.date,
                            disabled: isDisabled,
                          })
                        }
                        className={join(
                          "h-11 min-w-10 flex-1 items-center justify-center rounded-button",
                          isToday && !isSelected && "border border-brand",
                          isSelected && "bg-brand-strong",
                          isDisabled && "opacity-50"
                        )}
                      >
                        <Typography
                          variant={isSelected ? "body-14-medium" : "body-14"}
                          color={
                            isSelected
                              ? "surface"
                              : cell.inMonth && !isDisabled
                                ? "text"
                                : "text-muted"
                          }
                          className={isDisabled ? "line-through" : undefined}
                        >
                          {cell.date.day}
                        </Typography>
                      </Pressable>
                    )
                  })}
                </View>
              ))}
            </View>
          </Animated.View>
        </View>
      </View>
    </GestureDetector>
  )
}

function GridOption({
  label,
  accessibilityLabel,
  selected,
  disabled,
  onPress,
  testID,
}: {
  label: string
  accessibilityLabel: string
  selected: boolean
  disabled: boolean
  onPress: () => void
  testID: string
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={join(
        "h-11 w-1/3 items-center justify-center rounded-button",
        selected && "bg-brand-strong",
        disabled && "opacity-50"
      )}
    >
      <Typography
        variant={selected ? "body-14-medium" : "body-14"}
        color={selected ? "surface" : disabled ? "text-muted" : "text"}
      >
        {label}
      </Typography>
    </Pressable>
  )
}

function MonthGrid({ state, dispatch, constraints }: ViewProps<"month">) {
  const { year } = state.visible
  return (
    <View className="flex-row flex-wrap gap-y-2">
      {MONTH_NAMES.map((name, index) => {
        const month = index + 1
        return (
          <GridOption
            key={name}
            testID={`date-picker-month-${month}`}
            label={name.slice(0, 3)}
            accessibilityLabel={name}
            selected={month === state.visible.month}
            disabled={isMonthDisabled({ year, month }, constraints)}
            onPress={() => dispatch({ type: "selectMonth", month })}
          />
        )
      })}
    </View>
  )
}

function YearGrid({ state, dispatch, constraints }: ViewProps<"year">) {
  return (
    <View className="flex-row flex-wrap gap-y-2">
      {yearBlock(state.blockCenter).map((year) => (
        <GridOption
          key={year}
          testID={`date-picker-year-${year}`}
          label={String(year)}
          accessibilityLabel={String(year)}
          selected={year === state.visible.year}
          disabled={isYearDisabled(year, constraints)}
          onPress={() => dispatch({ type: "selectYear", year })}
        />
      ))}
    </View>
  )
}
