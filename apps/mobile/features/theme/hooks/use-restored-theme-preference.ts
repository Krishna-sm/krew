import * as React from "react"

import { restoreThemePreference } from "../theme-preference"

export function useRestoredThemePreference(): boolean {
  const [restored, setRestored] = React.useState(false)

  React.useEffect(() => {
    void restoreThemePreference().finally(() => setRestored(true))
  }, [])

  return restored
}
