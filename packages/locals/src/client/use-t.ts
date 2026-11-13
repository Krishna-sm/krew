import { useContext } from "react"

import { LocalsContext, type LocalsContextValue } from "./locals-provider"

export function useT(): LocalsContextValue {
  const context = useContext(LocalsContext)
  if (!context) {
    throw new Error("[locals] useT() must be used within a <LocalsProvider>.")
  }
  return context
}
