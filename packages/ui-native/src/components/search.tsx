import { typography } from "@krew/ui-shared/tokens"
import { View } from "react-native"

import { Button } from "./button"
import { Icon } from "./icon"
import { InputGroup, type InputProps } from "./input"
import { Typography } from "./typography"

export interface SearchProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onChangeText"
> {
  value: string
  onChangeText: (text: string) => void
  onClear: () => void
  clearLabel: string
  resultsLabel?: string
  wrapperClassName?: string
}

export function Search({
  value,
  onChangeText,
  onClear,
  clearLabel,
  resultsLabel,
  wrapperClassName,
  className,
  disabled,
  testID = "search",
  ...props
}: SearchProps) {
  const showResults = Boolean(resultsLabel) && value.trim() !== ""

  return (
    <View
      testID={testID}
      className={["gap-2", wrapperClassName].filter(Boolean).join(" ")}
    >
      <InputGroup
        disabled={disabled}
        testID={`${testID}-group`}
        className="rounded-chip px-5"
      >
        <InputGroup.Prefix>
          <Icon name="Search" size={20} color="text-muted" />
        </InputGroup.Prefix>
        <InputGroup.Input
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          testID={`${testID}-input`}
          className={className}
          style={{ fontSize: typography["subhead-16"].fontSize }}
          {...props}
        />
        {value !== "" && !disabled ? (
          <InputGroup.Suffix inset="button">
            <Button
              variant="ghost"
              size="sm"
              onPress={onClear}
              accessibilityLabel={clearLabel}
              testID={`${testID}-clear`}
              className="h-9 w-9 rounded-chip p-0"
            >
              <Icon name="X" size={18} color="text-muted" />
            </Button>
          </InputGroup.Suffix>
        ) : null}
      </InputGroup>
      {showResults ? (
        <Typography
          variant="body-14"
          color="text-muted"
          numberOfLines={1}
          accessibilityLiveRegion="polite"
          testID={`${testID}-results`}
          className="px-1"
        >
          {resultsLabel}
        </Typography>
      ) : null}
    </View>
  )
}
