export const ReduceMotion = {
  System: "system",
  Always: "always",
  Never: "never",
} as const

export const reducedMotion = { enabled: false }

export function useReducedMotion() {
  return reducedMotion.enabled
}
