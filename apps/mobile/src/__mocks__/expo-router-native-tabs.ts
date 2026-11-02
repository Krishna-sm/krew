import * as React from "react"

export const NativeTabTriggerLabel = (props: Record<string, unknown>) =>
  React.createElement("NativeTabsTriggerLabel", props)

export const NativeTabTriggerIcon = (props: Record<string, unknown>) =>
  React.createElement("NativeTabsTriggerIcon", props)

export const NativeTabTrigger = Object.assign(
  (props: Record<string, unknown>) =>
    React.createElement("NativeTabsTrigger", props),
  {
    Icon: NativeTabTriggerIcon,
    Label: NativeTabTriggerLabel,
  }
)

export const NativeTabs = Object.assign(
  (props: Record<string, unknown>) => React.createElement("NativeTabs", props),
  {
    Trigger: NativeTabTrigger,
  }
)
