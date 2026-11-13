import { useState } from "react"
import { createRoot } from "react-dom/client"

import { LocalsProvider, useT } from "../../src/client"
import { locales } from "../../src/shared/locales"

const initialResources = {
  auth: {
    title: "Welcome to Krew",
    otp: {
      subtitle: "Enter the 6-digit code sent to {{phone}}",
    },
  },
  common: {
    actions: {
      save: "Save",
    },
  },
}

const hiFallbackResources = {
  auth: {
    title: "Welcome to Krew",
    otp: {
      subtitle: "Enter the 6-digit code sent to {{phone}}",
    },
  },
  common: {
    actions: {
      save: "Save",
    },
  },
}

function AuthView() {
  const { t, locale, setLocale, isPending } = useT()
  const [phone, setPhone] = useState("+919876543210")

  return (
    <div id="app-root">
      <div id="current-locale">{locale}</div>
      <div id="auth-title">{t("auth.title")}</div>
      <div id="otp-message">{t("auth.otp.subtitle", { phone })}</div>
      <span id="pending-indicator">{isPending ? "pending" : "idle"}</span>

      <span
        id="btn-hi"
        role="button"
        tabIndex={0}
        onClick={() => setLocale("hi")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") void setLocale("hi")
        }}
      >
        Switch to Hindi
      </span>
      <span
        id="btn-en"
        role="button"
        tabIndex={0}
        onClick={() => setLocale(locales[0])}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") void setLocale(locales[0])
        }}
      >
        Switch to English
      </span>
      <span
        id="btn-change-phone"
        role="button"
        tabIndex={0}
        onClick={() => setPhone("+919988776655")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setPhone("+919988776655")
        }}
      >
        Change Phone to 9988776655
      </span>
      <span
        id="btn-rapid-toggle"
        role="button"
        tabIndex={0}
        onClick={() => {
          void setLocale("hi")
          void setLocale(locales[0])
          void setLocale("hi")
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            void setLocale("hi")
            void setLocale(locales[0])
            void setLocale("hi")
          }
        }}
      >
        Rapid Toggle
      </span>
    </div>
  )
}

function Root() {
  return (
    <LocalsProvider
      locale={locales[0]}
      initialResources={initialResources}
      fallbackResources={hiFallbackResources}
    >
      <AuthView />
    </LocalsProvider>
  )
}

const container = document.getElementById("root")
if (container) {
  const root = createRoot(container)
  root.render(<Root />)
}
