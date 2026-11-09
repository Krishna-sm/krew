import { useT } from "@krew/locals/client"
import { Chip } from "@krew/ui-native/components/chip"
import { ScrollView, View } from "react-native"

export function formatAppliedFilterLabel(
  category: string,
  values: string[]
): string {
  if (values.length === 0) return ""
  if (values.length === 1) return `${category}: ${values[0]}`
  return `${category}: ${values[0]}, +${values.length - 1}`
}

export interface AppliedFilterItem {
  key: string
  category: string
  values: string[]
  onRemove: () => void
}

export interface AppliedFilterChipsProps {
  items: AppliedFilterItem[]
  onClearAll: () => void
  clearLabel?: string
  testID?: string
}

export function AppliedFilterChips({
  items,
  onClearAll,
  clearLabel,
  testID = "applied-filter-chips",
}: AppliedFilterChipsProps) {
  const { t } = useT()

  if (items.length === 0) return null

  return (
    <View className="py-2" testID={testID}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 8,
          alignItems: "center",
        }}
      >
        {items.map((item) => {
          const label = formatAppliedFilterLabel(item.category, item.values)
          return (
            <Chip
              key={item.key}
              variant="input"
              size="sm"
              label={label}
              onRemove={item.onRemove}
              removeAccessibilityLabel={`Remove ${item.category} filter`}
              testID={`applied-filter-${item.key}`}
            />
          )
        })}

        <Chip
          variant="ghost"
          size="sm"
          icon="X"
          label={clearLabel ?? t("department.filters.clear")}
          onPress={onClearAll}
          testID="applied-filter-clear-all"
        />
      </ScrollView>
    </View>
  )
}
