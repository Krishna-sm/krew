import type * as React from "react"

export interface OnboardingSlide {
  key: string
  title: string
  body: string
  tintClassName: string
  Illustration: React.ComponentType
}

export interface OnboardingScreenProps {
  onContinue?: () => void
  autoPlayMs?: number
}
