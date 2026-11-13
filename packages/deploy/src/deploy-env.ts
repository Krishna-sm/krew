export type Target = "production" | "preview"

export const ENV_FILES: Record<Target, string> = {
  production: ".env.prod",
  preview: ".env.preview",
}

export type KeySource =
  | { kind: "github-variable" }
  | { kind: "vercel-lookup" }
  | { kind: "manual"; where: string }

export interface DeployKey {
  name: string
  targets: Target[]
  source: KeySource
  optional?: boolean
}

const both: Target[] = ["production", "preview"]
const github = { kind: "github-variable" } as const
const vercel = { kind: "vercel-lookup" } as const
const manual = (where: string) => ({ kind: "manual", where }) as const

export const DEPLOY_KEYS: DeployKey[] = [
  {
    name: "VERCEL_TOKEN",
    targets: both,
    source: manual(
      "vercel.com/account/tokens: create a token with access to the krew projects"
    ),
  },
  { name: "VERCEL_ORG_ID", targets: both, source: vercel },
  { name: "VERCEL_API_PROJECT_ID", targets: both, source: vercel },
  { name: "VERCEL_WEB_PROJECT_ID", targets: both, source: vercel },
  { name: "VERCEL_STORYBOOK_PROJECT_ID", targets: both, source: vercel },
  {
    name: "BETTER_AUTH_SECRET",
    targets: both,
    source: manual(
      "the value already in use. A new production value signs every user out; preview can use `openssl rand -base64 32`"
    ),
  },
  {
    name: "SMTP_PASS",
    targets: both,
    source: manual(
      "the SMTP account's password or app password, for SMTP_USER"
    ),
  },
  { name: "SMTP_HOST", targets: both, source: github },
  { name: "SMTP_PORT", targets: both, source: github },
  { name: "SMTP_USER", targets: both, source: github },
  { name: "EMAIL_FROM", targets: both, source: github },
  { name: "CORS_ORIGINS", targets: both, source: github },
  { name: "WEB_APP_URL", targets: both, source: github },
  { name: "LOG_LEVEL", targets: both, source: github },
  { name: "OTEL_SAMPLING_RATE", targets: both, source: github },
  { name: "OTP_CHANNEL", targets: both, source: github },
  { name: "FIREBASE_ANDROID_APP_ID", targets: both, source: github },
  {
    name: "FIREBASE_API_SERVICE_ACCOUNT",
    targets: both,
    optional: true,
    source: manual(
      "Firebase console > Project settings > Service accounts > Generate new private key (JSON on one line). Not set in GitHub today"
    ),
  },
  {
    name: "NEON_API_KEY",
    targets: ["preview"],
    source: manual("console.neon.tech > Account settings > API keys"),
  },
  { name: "NEON_PROJECT_ID", targets: ["preview"], source: github },
  {
    name: "DATABASE_URL",
    targets: ["production"],
    source: manual(
      "console.neon.tech > production branch > Connect, pooled connection string"
    ),
  },
  {
    name: "DATABASE_MIGRATION_URL",
    targets: ["production"],
    source: manual(
      "console.neon.tech > production branch > Connect, direct (unpooled) connection string"
    ),
  },
  {
    name: "FIREBASE_SERVICE_ACCOUNT",
    targets: ["production"],
    optional: true,
    source: manual(
      "Firebase console > Project settings > Service accounts > Generate new private key (JSON on one line). Needed only for distribute:android"
    ),
  },
  {
    name: "FIREBASE_ANDROID_STORYBOOK_APP_ID",
    targets: ["production"],
    optional: true,
    source: manual(
      "Firebase console > Project settings > Add app > Android, package app.krew.ui, in the same project as FIREBASE_ANDROID_APP_ID. Needed only for distribute:android:ui"
    ),
  },
  {
    name: "FIREBASE_TESTER_GROUPS",
    targets: ["production"],
    source: github,
    optional: true,
  },
  {
    name: "RELEASE_API_URL",
    targets: ["production"],
    source: github,
    optional: true,
  },
]

export const keysFor = (target: Target) =>
  DEPLOY_KEYS.filter((key) => key.targets.includes(target))

export function parseEnvFile(contents: string): Map<string, string> {
  const entries = new Map<string, string>()
  for (const line of contents.split("\n")) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(
      line
    )
    const [, name, value] = match ?? []
    if (!name || value === undefined) continue
    const raw = value.trim()
    const quoted = /^(['"])([\s\S]*)\1$/.exec(raw)
    entries.set(name, quoted?.[2] ?? raw)
  }
  return entries
}

function quote(name: string, value: string) {
  if (/^[A-Za-z0-9_./:@,+-]*$/.test(value)) return value
  if (!value.includes("'")) return `'${value}'`
  if (!value.includes('"')) return `"${value}"`
  throw new Error(
    `env: ${name} holds both quote characters; add it to the file by hand`
  )
}

export function withMissing(
  contents: string,
  values: Map<string, string>
): string {
  const present = parseEnvFile(contents)
  const added = [...values]
    .filter(([name, value]) => !present.has(name) && value !== "")
    .map(([name, value]) => `${name}=${quote(name, value)}`)
  if (!added.length) return contents
  const base =
    contents === "" || contents.endsWith("\n") ? contents : `${contents}\n`
  return `${base}${added.join("\n")}\n`
}

export interface KeyReport {
  key: DeployKey
  present: boolean
}

export function reportKeys(
  target: Target,
  env: Map<string, string>
): KeyReport[] {
  return keysFor(target).map((key) => ({
    key,
    present: (env.get(key.name) ?? "") !== "",
  }))
}

export function missingRequired(
  target: Target,
  env: Map<string, string>
): string[] {
  return reportKeys(target, env)
    .filter(({ key, present }) => !present && !key.optional)
    .map(({ key }) => key.name)
}
