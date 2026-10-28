import {
  phoneSignInMessages,
  phoneSignInSchema,
  verifyCodeMessages,
  verifyCodeSchema,
} from "@krew/contracts-auth"
import { createZodResolver } from "@krew/infra/forms"
import { isValidPhoneNumberForCountry } from "@krew/infra/phoneNumber"

const phoneFormSchema = phoneSignInSchema.refine(
  (data) => isValidPhoneNumberForCountry(data.phone, data.country),
  { path: ["phone"] }
)

export const phoneFormResolver = createZodResolver(
  phoneFormSchema,
  phoneSignInMessages
)

export const codeFormResolver = createZodResolver(
  verifyCodeSchema,
  verifyCodeMessages
)
