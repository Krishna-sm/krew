import { Skeleton } from "@krew/ui-native/components/skeleton"
import * as React from "react"
import { type DimensionValue, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export interface AppLoadingSkeletonProps {
  testID?: string
  /**
   * If true, wraps sections in a ScrollView matching the home dashboard scrolling behavior.
   * Defaults to true.
   */
  scrollable?: boolean
  /**
   * Whether to display the top header skeleton with greeting, avatar, and notification placeholders.
   * Defaults to true.
   */
  showHeader?: boolean
  /**
   * Whether to display the punch card skeleton container.
   * Defaults to true.
   */
  showPunchCard?: boolean
  /**
   * Whether to display the quick actions grid skeleton.
   * Defaults to true.
   */
  showQuickActions?: boolean
  /**
   * Whether to display the upcoming leaves skeleton section.
   * Defaults to true.
   */
  showUpcomingLeaves?: boolean
  /**
   * Whether to display the upcoming birthdays skeleton section.
   * Defaults to true.
   */
  showUpcomingBirthdays?: boolean
  /**
   * Optional custom class for the outer container.
   */
  className?: string
  /**
   * Custom sections or child components to render instead of (or in addition to) default sections.
   */
  children?: React.ReactNode
}

export interface SkeletonHeaderProps {
  testID?: string
  topInset?: number
}

function SkeletonHeader({
  testID = "skeleton-header",
  topInset,
}: SkeletonHeaderProps) {
  const insets = useSafeAreaInsets()
  const resolvedTopInset = topInset ?? insets?.top ?? 0

  return (
    <View
      testID={testID}
      className="flex-row items-center justify-between px-4 pb-3"
      style={{ paddingTop: resolvedTopInset }}
    >
      <View className="flex-col justify-center">
        <Skeleton
          testID={`${testID}-greeting`}
          variant="text"
          width={140}
          height={20}
          className="rounded"
        />
        <Skeleton
          testID={`${testID}-subtitle`}
          variant="text"
          width={90}
          height={12}
          className="mt-1.5 rounded"
        />
      </View>
      <View className="flex-row items-center gap-2">
        <Skeleton
          testID={`${testID}-bell`}
          variant="circular"
          width={36}
          height={36}
        />
        <Skeleton
          testID={`${testID}-avatar`}
          variant="circular"
          width={40}
          height={40}
        />
      </View>
    </View>
  )
}

export interface SkeletonPunchCardProps {
  testID?: string
}

function SkeletonPunchCard({
  testID = "skeleton-punch-card",
}: SkeletonPunchCardProps) {
  return (
    <View
      testID={testID}
      className="rounded-sheet border border-border bg-surface p-5"
    >
      <Skeleton
        testID={`${testID}-date`}
        variant="text"
        width={130}
        height={20}
        className="rounded"
      />
      <View className="mt-4 flex-row items-center justify-between">
        <View className="flex-1 flex-col justify-between pr-3">
          <View className="mb-4 flex-row items-center justify-between gap-4">
            <View>
              <Skeleton
                variant="text"
                width={56}
                height={12}
                className="rounded"
              />
              <Skeleton
                variant="text"
                width={80}
                height={20}
                className="mt-1.5 rounded"
              />
            </View>
            <View>
              <Skeleton
                variant="text"
                width={64}
                height={12}
                className="rounded"
              />
              <Skeleton
                variant="text"
                width={80}
                height={20}
                className="mt-1.5 rounded"
              />
            </View>
          </View>
          <Skeleton
            testID={`${testID}-button`}
            variant="rectangular"
            className="h-11 w-full rounded-sheet"
          />
        </View>
        <Skeleton
          testID={`${testID}-ring`}
          variant="circular"
          width={88}
          height={88}
        />
      </View>
    </View>
  )
}

export interface SkeletonQuickActionsProps {
  testID?: string
  count?: number
}

function SkeletonQuickActions({
  testID = "skeleton-quick-actions",
  count = 4,
}: SkeletonQuickActionsProps) {
  return (
    <View testID={testID} className="gap-3">
      <Skeleton
        testID={`${testID}-title`}
        variant="text"
        width={110}
        height={18}
        className="rounded"
      />
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {Array.from({ length: count }).map((_, index) => (
          <View
            key={index}
            testID={`${testID}-item-${index}`}
            className="h-28 w-[48%] items-center justify-center gap-2 rounded-card border border-border bg-surface p-3"
          >
            <Skeleton variant="circular" width={38} height={38} />
            <Skeleton
              variant="text"
              width={68}
              height={12}
              className="rounded"
            />
          </View>
        ))}
      </View>
    </View>
  )
}

export interface SkeletonUpcomingLeavesProps {
  testID?: string
  itemCount?: number
}

function SkeletonUpcomingLeaves({
  testID = "skeleton-upcoming-leaves",
  itemCount = 2,
}: SkeletonUpcomingLeavesProps) {
  return (
    <View testID={testID} className="gap-3">
      <View className="flex-row items-center justify-between">
        <Skeleton
          testID={`${testID}-title`}
          variant="text"
          width={140}
          height={18}
          className="rounded"
        />
        <Skeleton variant="text" width={52} height={12} className="rounded" />
      </View>
      <View className="gap-2.5">
        {Array.from({ length: itemCount }).map((_, index) => (
          <View
            key={index}
            testID={`${testID}-item-${index}`}
            className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3.5"
          >
            <View className="mr-2 flex-1 flex-row items-center gap-3">
              <Skeleton variant="circular" width={38} height={38} />
              <View className="flex-1 gap-1">
                <Skeleton
                  variant="text"
                  width={115}
                  height={14}
                  className="rounded"
                />
                <Skeleton
                  variant="text"
                  width={85}
                  height={12}
                  className="rounded"
                />
              </View>
            </View>
            <Skeleton variant="rectangular" className="h-6 w-16 rounded-chip" />
          </View>
        ))}
      </View>
    </View>
  )
}

export interface SkeletonUpcomingBirthdaysProps {
  testID?: string
  itemCount?: number
}

function SkeletonUpcomingBirthdays({
  testID = "skeleton-upcoming-birthdays",
  itemCount = 2,
}: SkeletonUpcomingBirthdaysProps) {
  return (
    <View testID={testID} className="gap-3">
      <View className="flex-row items-center justify-between">
        <Skeleton
          testID={`${testID}-title`}
          variant="text"
          width={150}
          height={18}
          className="rounded"
        />
        <Skeleton variant="text" width={52} height={12} className="rounded" />
      </View>
      <View className="gap-2.5">
        {Array.from({ length: itemCount }).map((_, index) => (
          <View
            key={index}
            testID={`${testID}-item-${index}`}
            className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3.5"
          >
            <View className="mr-2 flex-1 flex-row items-center gap-3">
              <Skeleton variant="circular" width={40} height={40} />
              <View className="flex-1 gap-1">
                <Skeleton
                  variant="text"
                  width={130}
                  height={14}
                  className="rounded"
                />
                <Skeleton
                  variant="text"
                  width={90}
                  height={12}
                  className="rounded"
                />
              </View>
            </View>
            <Skeleton variant="circular" width={32} height={32} />
          </View>
        ))}
      </View>
    </View>
  )
}

export interface SkeletonSectionProps {
  testID?: string
  titleWidth?: DimensionValue
  showAction?: boolean
  actionWidth?: DimensionValue
  itemCount?: number
  className?: string
  children?: React.ReactNode
}

function SkeletonSection({
  testID = "skeleton-generic-section",
  titleWidth = 140,
  showAction = true,
  actionWidth = 52,
  itemCount = 2,
  className = "gap-3",
  children,
}: SkeletonSectionProps) {
  return (
    <View testID={testID} className={className}>
      <View className="flex-row items-center justify-between">
        <Skeleton
          testID={`${testID}-title`}
          variant="text"
          width={titleWidth}
          height={18}
          className="rounded"
        />
        {showAction && (
          <Skeleton
            testID={`${testID}-action`}
            variant="text"
            width={actionWidth}
            height={12}
            className="rounded"
          />
        )}
      </View>
      {children ?? (
        <View className="gap-2.5">
          {Array.from({ length: itemCount }).map((_, index) => (
            <View
              key={index}
              testID={`${testID}-item-${index}`}
              className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3.5"
            >
              <View className="mr-2 flex-1 flex-row items-center gap-3">
                <Skeleton variant="circular" width={38} height={38} />
                <View className="flex-1 gap-1">
                  <Skeleton
                    variant="text"
                    width="60%"
                    height={14}
                    className="rounded"
                  />
                  <Skeleton
                    variant="text"
                    width="40%"
                    height={12}
                    className="rounded"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

export interface SkeletonCardProps {
  testID?: string
  className?: string
  children?: React.ReactNode
}

function SkeletonCard({
  testID = "skeleton-generic-card",
  className = "rounded-card border border-border bg-surface p-4 gap-2.5",
  children,
}: SkeletonCardProps) {
  return (
    <View testID={testID} className={className}>
      {children ?? (
        <>
          <Skeleton
            variant="text"
            width="60%"
            height={16}
            className="rounded"
          />
          <Skeleton
            variant="text"
            width="40%"
            height={12}
            className="rounded"
          />
        </>
      )}
    </View>
  )
}

export interface SkeletonRowProps {
  testID?: string
  className?: string
}

function SkeletonRow({
  testID = "skeleton-generic-row",
  className = "flex-row items-center justify-between rounded-card border border-border bg-surface p-3.5",
}: SkeletonRowProps) {
  return (
    <View testID={testID} className={className}>
      <View className="mr-2 flex-1 flex-row items-center gap-3">
        <Skeleton variant="circular" width={38} height={38} />
        <View className="flex-1 gap-1">
          <Skeleton
            variant="text"
            width="65%"
            height={14}
            className="rounded"
          />
          <Skeleton
            variant="text"
            width="45%"
            height={12}
            className="rounded"
          />
        </View>
      </View>
    </View>
  )
}

export function AppLoadingSkeleton({
  testID = "app-loading-skeleton",
  scrollable = true,
  showHeader = true,
  showPunchCard = true,
  showQuickActions = true,
  showUpcomingLeaves = true,
  showUpcomingBirthdays = true,
  className = "flex-1 bg-bg",
  children,
}: AppLoadingSkeletonProps) {
  const insets = useSafeAreaInsets()
  const bottomInset = insets?.bottom ?? 0

  const content = children ?? (
    <View className="gap-6">
      {showPunchCard && <SkeletonPunchCard testID="skeleton-punch-card" />}
      {showQuickActions && (
        <SkeletonQuickActions testID="skeleton-quick-actions" />
      )}
      {showUpcomingLeaves && (
        <SkeletonUpcomingLeaves testID="skeleton-upcoming-leaves" />
      )}
      {showUpcomingBirthdays && (
        <SkeletonUpcomingBirthdays testID="skeleton-upcoming-birthdays" />
      )}
    </View>
  )

  return (
    <View testID={testID} className={className}>
      {showHeader && <SkeletonHeader testID="skeleton-header" />}
      {scrollable ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: bottomInset + 96,
          }}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        <View className="flex-1 px-4 pt-4">{content}</View>
      )}
    </View>
  )
}

AppLoadingSkeleton.Header = SkeletonHeader
AppLoadingSkeleton.PunchCard = SkeletonPunchCard
AppLoadingSkeleton.QuickActions = SkeletonQuickActions
AppLoadingSkeleton.UpcomingLeaves = SkeletonUpcomingLeaves
AppLoadingSkeleton.UpcomingBirthdays = SkeletonUpcomingBirthdays
AppLoadingSkeleton.Section = SkeletonSection
AppLoadingSkeleton.Card = SkeletonCard
AppLoadingSkeleton.Row = SkeletonRow
