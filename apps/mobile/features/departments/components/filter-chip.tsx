import { Button } from "@krew/ui-native/components/button"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"

export interface FilterChipProps {
  label: string
  selected?: boolean
  onPress: () => void
  icon?: IconName
  testID?: string
  className?: string
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  icon,
  testID = "filter-chip",
  className,
}: FilterChipProps) {
  return (
    <Button
      variant={selected ? "primary" : "ghost"}
      size="sm"
      onPress={onPress}
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: selected }}
      testID={testID}
      className={[
        "h-8 flex-row items-center gap-1.5 rounded-chip px-3 py-0 min-h-[32px] shadow-none",
        selected
          ? "bg-brand-strong border border-brand-strong"
          : "bg-transparent border border-border",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {selected ? (
        <Icon
          name="Check"
          size={14}
          color="surface"
          testID={`${testID}-check`}
        />
      ) : icon ? (
        <Icon name={icon} size={14} color="text-muted" />
      ) : null}
      <Typography
        variant="caption-12-medium"
        color={selected ? "surface" : "text"}
      >
        {label}
      </Typography>
    </Button>
  )
}
