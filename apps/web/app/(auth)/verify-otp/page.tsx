import type { Metadata } from "next"

import { VerifyOtpView } from "@/features/auth/components/verify-otp-view"

export const metadata: Metadata = {
  title: "Verify code · Krew",
  description: "Verify your phone number with the 6-digit code.",
}

export default function VerifyOtpPage() {
  return <VerifyOtpView />
}
