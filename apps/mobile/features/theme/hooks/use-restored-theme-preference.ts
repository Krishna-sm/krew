import { DEFAULT_CUSTOM_RGB, DEFAULT_THEME_ID } from "@krew/ui-shared/themes"
import * as React from "react"

import { type RestoredThemeState, restoreThemeState } from "../theme-preference"

export interface UseRestoredThemeStateResult extends RestoredThemeState {
  readonly restored: boolean
}

export function useRestoredThemePreference(): UseRestoredThemeStateResult {
  const [state, setState] = React.useState<UseRestoredThemeStateResult>({
    restored: false,
    preference: "system",
    themeId: DEFAULT_THEME_ID,
    customRgb: DEFAULT_CUSTOM_RGB,
  })

  React.useEffect(() => {
    let active = true
    void restoreThemeState()
      .then((restoredState) => {
        if (!active) return
        setState({
          restored: true,
          preference: restoredState.preference,
          themeId: restoredState.themeId,
          customRgb: restoredState.customRgb,
        })
      })
      .catch(() => {
        if (!active) return
        setState((prev) => ({ ...prev, restored: true }))
      })
    return () => {
      active = false
    }
  }, [])

  return state
}
