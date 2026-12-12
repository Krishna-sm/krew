// Master SVG Asset URLs from docs/brand/
import androidForegroundSvgUrl from "@krew/brand/android-icon-foreground.svg"
import androidMonochromeSvgUrl from "@krew/brand/android-icon-monochrome.svg"
import iconSquareSvgUrl from "@krew/brand/krew-icon-square.svg"
import iconSvgUrl from "@krew/brand/krew-icon.svg"
import wordmarkDarkUrl from "@krew/brand/krew-wordmark-dark.svg"
import wordmarkLightUrl from "@krew/brand/krew-wordmark-light.svg"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, waitFor, within } from "storybook/test"

import { Button } from "../components/button"
import { Image } from "../components/image"
import { Typography } from "../components/typography"

const WORDMARK_ASPECT_RATIO = 2598 / 933

async function expectImageLoaded(wrapper: Element) {
  await waitFor(() => {
    const img = wrapper.querySelector("img")
    expect(img?.complete).toBe(true)
    expect(img?.naturalWidth).toBeGreaterThan(0)
  })
}

// Master vector path definitions for inline inspection rendering
const WORDMARK_PATH_D =
  "M526 0L366 0L179-249L365-483L516-483L298-219L303-283L526 0M189 0L58 0L58-723L189-723 M701 0L570 0L570-483L701-483L701 0M701-267L650-301Q659-390 702-441.50Q745-493 826-493Q861-493 889-481.50Q917-470 940-444L858-350Q847-362 831.50-368Q816-374 796-374Q754-374 727.50-347.50Q701-321 701-267 M1204 10Q1128 10 1069-22.50Q1010-55 975.50-112Q941-169 941-242Q941-314 974.50-370.50Q1008-427 1066-460.50Q1124-494 1195-494Q1265-494 1318.50-462.50Q1372-431 1402.50-376.50Q1433-322 1433-253Q1433-240 1431.50-226.50Q1430-213 1426-196L1020-195L1020-293L1365-294L1312-253Q1310-296 1296.50-325Q1283-354 1257.50-369.50Q1232-385 1195-385Q1156-385 1127-367.50Q1098-350 1082.50-318.50Q1067-287 1067-244Q1067-200 1083.50-167.50Q1100-135 1131-117.50Q1162-100 1203-100Q1240-100 1270-112.50Q1300-125 1322-150L1399-73Q1364-32 1313.50-11Q1263 10 1204 10 M1731 0L1637 0L1456-483L1588-483L1706-132L1666-131L1787-483L1882-483L2003-131L1963-132L2081-483L2213-483L2033 0L1938 0L1816-334L1853-334"

const ICON_K_PATH_D =
  "M526 0L366 0L179-249L291-390L439-390L298-219L303-283L526 0M189 0L58 0L58-723L189-723Z"

// Internal vector components supporting interactive inspection
function WordmarkVector({
  variant = "light",
  showGuides = false,
  className = "",
}: {
  variant?: "light" | "dark"
  showGuides?: boolean
  className?: string
}) {
  const isLight = variant === "light"
  const textColor = isLight ? "#111827" : "#F3F4F6"
  const dotColor = isLight ? "#1E9E6A" : "#34C88A"

  // Wordmark viewBox: 2598 x 933
  // Dot height = 136 (radius = 68 at cx=2330, cy=-68 inside g translateY=823 -> y=755, height=136)
  // Text bounding box roughly: x=158 to 2498, y=100 to 833
  return (
    <div className={`relative inline-block ${className}`}>
      <svg
        viewBox="0 0 2598 933"
        className="h-auto w-full max-w-full"
        xmlns="http://www.w3.org/2000/svg"
        data-testid={`brand-wordmark-vector-${variant}`}
      >
        <g transform="translate(100, 823)">
          <path fill={textColor} d={WORDMARK_PATH_D} />
          <circle cx="2330" cy="-68" r="68" fill={dotColor} />
        </g>

        {showGuides && (
          <g className="text-brand">
            {/* Outer Exclusion Zone (ViewBox boundary) */}
            <rect
              x="2"
              y="2"
              width="2594"
              height="929"
              fill="none"
              stroke="#1E9E6A"
              strokeWidth="6"
              strokeDasharray="24 12"
              opacity="0.85"
            />
            {/* Inner Content Bounding Box */}
            <rect
              x="158"
              y="100"
              width="2340"
              height="733"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="4"
              strokeDasharray="16 8"
              opacity="0.75"
            />
            {/* Clear Space Rulers (Margin = Dot Height = 136px) */}
            {/* Top margin */}
            <line
              x1="1299"
              y1="2"
              x2="1299"
              y2="100"
              stroke="#1E9E6A"
              strokeWidth="6"
            />
            {/* Bottom margin */}
            <line
              x1="1299"
              y1="833"
              x2="1299"
              y2="931"
              stroke="#1E9E6A"
              strokeWidth="6"
            />
            {/* Left margin */}
            <line
              x1="2"
              y1="466"
              x2="158"
              y2="466"
              stroke="#1E9E6A"
              strokeWidth="6"
            />
            {/* Right margin */}
            <line
              x1="2498"
              y1="466"
              x2="2596"
              y2="466"
              stroke="#1E9E6A"
              strokeWidth="6"
            />

            {/* Labels in guides */}
            <text
              x="1320"
              y="60"
              fill="#1E9E6A"
              fontSize="48"
              fontFamily="monospace"
              fontWeight="bold"
            >
              h (Dot Height)
            </text>
            <text
              x="1320"
              y="895"
              fill="#1E9E6A"
              fontSize="48"
              fontFamily="monospace"
              fontWeight="bold"
            >
              h (Clear Space)
            </text>
            <text
              x="25"
              y="440"
              fill="#1E9E6A"
              fontSize="44"
              fontFamily="monospace"
              fontWeight="bold"
            >
              h
            </text>
            <text
              x="2515"
              y="440"
              fill="#1E9E6A"
              fontSize="44"
              fontFamily="monospace"
              fontWeight="bold"
            >
              h
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}

function AppIconVector({
  variant = "rounded",
  showSafeZone = false,
  className = "",
}: {
  variant?: "rounded" | "square" | "adaptive-foreground" | "monochrome"
  showSafeZone?: boolean
  className?: string
}) {
  if (variant === "adaptive-foreground" || variant === "monochrome") {
    const isMono = variant === "monochrome"
    return (
      <svg
        viewBox="0 0 108 108"
        className={`h-auto w-full ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        data-testid={`brand-icon-vector-${variant}`}
      >
        <g transform="translate(34.14, 78.58) scale(0.068)">
          <path fill="#FFFFFF" d={ICON_K_PATH_D} />
          <circle
            cx="439"
            cy="-484"
            r="75"
            fill={isMono ? "#FFFFFF" : "#34C88A"}
          />
        </g>
        {showSafeZone && (
          <circle
            cx="54"
            cy="54"
            r="33"
            fill="none"
            stroke="#34C88A"
            strokeWidth="0.8"
            strokeDasharray="2 1.5"
          />
        )}
      </svg>
    )
  }

  const isRounded = variant === "rounded"
  return (
    <svg
      viewBox="0 0 1024 1024"
      className={`h-auto w-full ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      data-testid={`brand-icon-vector-${variant}`}
    >
      <rect
        width="1024"
        height="1024"
        rx={isRounded ? 224 : 0}
        fill="#0F5C43"
      />
      <g transform="translate(281.5, 797.5) scale(0.79)">
        <path fill="#FFFFFF" d={ICON_K_PATH_D} />
        <circle cx="439" cy="-484" r="75" fill="#34C88A" />
      </g>
    </svg>
  )
}

// -----------------------------------------------------------------------------
// Component Story 1: Wordmark
// -----------------------------------------------------------------------------
function WordmarkStory() {
  const [showGuides, setShowGuides] = React.useState(false)

  return (
    <div className="min-h-full space-y-8 bg-bg p-6 text-text">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="display-28" color="text">
            Krew Wordmark
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Lowercase Outfit SemiBold letterforms followed by the baseline
            check-in dot.
          </Typography>
        </div>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={showGuides}
          onClick={() => setShowGuides((prev) => !prev)}
          className={
            showGuides
              ? "border-brand bg-brand-soft text-brand-text"
              : undefined
          }
          data-testid="toggle-guides-button"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              showGuides ? "bg-brand" : "bg-text-muted"
            }`}
          />
          {showGuides ? "Hide Clear Space Guides" : "Show Clear Space Guides"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Light Wordmark Card */}
        <div
          data-testid="wordmark-light-card"
          className="flex flex-col rounded-card border border-border bg-surface p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <span className="text-subhead-16 font-semibold text-text">
                Light Wordmark
              </span>
              <span className="ml-2 rounded-chip border border-border bg-bg px-2 py-0.5 text-caption-12 text-text-muted">
                On color/surface or color/bg
              </span>
            </div>
            <a
              href={wordmarkLightUrl}
              download="krew-wordmark-light.svg"
              className="text-caption-12 text-brand-text hover:underline"
            >
              Download SVG
            </a>
          </div>

          <div className="my-8 flex min-h-40 items-center justify-center rounded-button border border-dashed border-border bg-surface p-6">
            <div className="w-full max-w-85">
              <WordmarkVector variant="light" showGuides={showGuides} />
            </div>
          </div>

          <div className="mt-auto space-y-2 border-t border-border pt-4 text-caption-12 text-text-muted">
            <div className="flex justify-between">
              <span>Text Color:</span>
              <code className="font-mono text-text">#111827 (color/text)</code>
            </div>
            <div className="flex justify-between">
              <span>Dot Color:</span>
              <code className="font-mono text-brand-text">
                #1E9E6A (color/brand)
              </code>
            </div>
            <div className="flex justify-between">
              <span>Master SVG File:</span>
              <Image
                src={wordmarkLightUrl}
                alt="Light Wordmark Asset"
                width={45}
                aspectRatio={WORDMARK_ASPECT_RATIO}
                fit="contain"
                testID="master-wordmark-light-asset"
              />
            </div>
          </div>
        </div>

        {/* Dark Wordmark Card */}
        <div
          data-testid="wordmark-dark-card"
          className="flex flex-col rounded-card border border-border bg-[#0F5C43] p-6 text-white shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-white/20 pb-3">
            <div>
              <span className="text-subhead-16 font-semibold text-white">
                Dark Wordmark
              </span>
              <span className="ml-2 rounded-chip border border-white/30 bg-black/20 px-2 py-0.5 text-caption-12 text-emerald-100">
                On #0F5C43 (brand-strong)
              </span>
            </div>
            <a
              href={wordmarkDarkUrl}
              download="krew-wordmark-dark.svg"
              className="text-caption-12 text-emerald-200 hover:underline"
            >
              Download SVG
            </a>
          </div>

          <div className="my-8 flex min-h-40 items-center justify-center rounded-button border border-dashed border-white/20 bg-[#0F5C43] p-6">
            <div className="w-full max-w-85">
              <WordmarkVector variant="dark" showGuides={showGuides} />
            </div>
          </div>

          <div className="mt-auto space-y-2 border-t border-white/20 pt-4 text-caption-12 text-emerald-100">
            <div className="flex justify-between">
              <span>Text Color:</span>
              <code className="font-mono text-white">#F3F4F6</code>
            </div>
            <div className="flex justify-between">
              <span>Dot Color:</span>
              <code className="font-mono text-white">#34C88A</code>
            </div>
            <div className="flex justify-between">
              <span>Master SVG File:</span>
              <Image
                src={wordmarkDarkUrl}
                alt="Dark Wordmark Asset"
                width={45}
                aspectRatio={WORDMARK_ASPECT_RATIO}
                fit="contain"
                testID="master-wordmark-dark-asset"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Clear Space & Sizing Guidance Card */}
      <div className="rounded-card border border-border bg-surface p-6">
        <Typography variant="heading-20" color="text">
          Geometry & Minimum Sizing
        </Typography>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-card border border-border bg-bg p-4">
            <div className="text-body-14-medium text-text">
              Clear Space Rule (1h)
            </div>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Always maintain an exclusion zone equal to the diameter of the dot
              (<code className="font-mono text-text">h = 136 units</code>) on
              all four sides. No adjacent typography, borders, or UI elements
              may encroach inside this perimeter.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-bg p-4">
            <div className="text-body-14-medium text-text">
              Minimum Size Threshold
            </div>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Wordmark minimum display width is{" "}
              <strong className="text-text">64px</strong> on digital screens to
              preserve dot legibility. For smaller containers, avatar bars, or
              mobile viewports below 64px, switch to the standalone{" "}
              <strong className="text-text">Krew Icon</strong>.
            </Typography>
          </div>
        </div>
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Component Story 2: AppIcons
// -----------------------------------------------------------------------------
function AppIconsStory() {
  const [showAndroidSafeCircle, setShowAndroidSafeCircle] = React.useState(true)

  const iconItems = [
    {
      id: "rounded",
      title: "Rounded Web / Splash Icon",
      file: "krew-icon.svg",
      assetUrl: iconSvgUrl,
      viewBox: "0 0 1024 1024",
      notes:
        "Corner radius rx 224 (21.875%). Used for Web favicon, Next.js metadata, and mobile splash screen.",
      element: <AppIconVector variant="rounded" />,
    },
    {
      id: "square",
      title: "iOS Full-Bleed Square Icon",
      file: "krew-icon-square.svg",
      assetUrl: iconSquareSvgUrl,
      viewBox: "0 0 1024 1024",
      notes:
        "Full bleed square with zero alpha channel or pre-rounded corners. iOS system mask applies the squircle.",
      element: <AppIconVector variant="square" />,
    },
    {
      id: "adaptive-foreground",
      title: "Android Adaptive Foreground (with 66dp Safe Circle)",
      file: "android-icon-foreground.svg",
      assetUrl: androidForegroundSvgUrl,
      viewBox: "0 0 108 108",
      notes:
        "108dp canvas with mark centered strictly inside the 66dp safe zone (scale 0.068). Composited over #0F5C43 background.",
      element: (
        <div className="relative h-full w-full rounded-full bg-[#0F5C43] p-2">
          <AppIconVector
            variant="adaptive-foreground"
            showSafeZone={showAndroidSafeCircle}
          />
        </div>
      ),
    },
    {
      id: "monochrome",
      title: "Android 13+ Themed (Monochrome)",
      file: "android-icon-monochrome.svg",
      assetUrl: androidMonochromeSvgUrl,
      viewBox: "0 0 108 108",
      notes:
        "Single white silhouette (k + dot) on transparent background. Dynamically tinted by Android Material You.",
      element: (
        <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#0F5C43] p-4">
          <AppIconVector variant="monochrome" />
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-full space-y-8 bg-bg p-6 text-text">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="display-28" color="text">
            App Icons & Platform Exports
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Platform-compliant vector icons matching docs/design.md §9.2 and
            §9.3.
          </Typography>
        </div>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={showAndroidSafeCircle}
          onClick={() => setShowAndroidSafeCircle((prev) => !prev)}
          className={
            showAndroidSafeCircle
              ? "border-brand bg-brand-soft text-brand-text"
              : undefined
          }
          data-testid="toggle-safe-zone-button"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              showAndroidSafeCircle ? "bg-brand" : "bg-text-muted"
            }`}
          />
          {showAndroidSafeCircle
            ? "Safe Circle: Visible"
            : "Safe Circle: Hidden"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {iconItems.map((item) => (
          <div
            key={item.id}
            data-testid={`app-icon-card-${item.id}`}
            className="flex flex-col rounded-card border border-border bg-surface p-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <Typography as="h2" variant="subhead-16" color="text">
                  {item.title}
                </Typography>
                <span className="font-mono text-caption-12 text-text-muted">
                  {item.file} ({item.viewBox})
                </span>
              </div>
              <a
                href={item.assetUrl}
                download={item.file}
                className="text-caption-12 text-brand-text hover:underline"
              >
                Download
              </a>
            </div>

            <div className="my-6 flex min-h-40 items-center justify-center rounded-button border border-border bg-bg p-6">
              <div className="h-32 w-32 shrink-0">{item.element}</div>
            </div>

            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-auto"
            >
              {item.notes}
            </Typography>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-caption-12">
              <span className="text-text-muted">Direct SVG Mount:</span>
              <Image
                src={item.assetUrl}
                alt={item.title}
                width={32}
                height={32}
                fit="contain"
                radius="button"
                className="bg-brand-soft"
                testID={`master-icon-asset-${item.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Component Story 3: ScaleBench
// -----------------------------------------------------------------------------
function ScaleBenchStory() {
  const sizes = [
    {
      size: 1024,
      label: "1024px",
      target: "App Store / Google Play Master",
      rx: 224,
    },
    {
      size: 512,
      label: "512px",
      target: "Android Adaptive Store Listing",
      rx: 112,
    },
    { size: 180, label: "180px", target: "Apple Touch Icon (Web)", rx: 40 },
    {
      size: 48,
      label: "48px",
      target: "Expo / Web Favicon (High DPI)",
      rx: 10,
    },
    { size: 32, label: "32px", target: "Desktop Browser Tab Favicon", rx: 7 },
    {
      size: 16,
      label: "16px",
      target: "Address Bar / Bookmark Favicon",
      rx: 3.5,
    },
  ] as const

  return (
    <div className="min-h-full space-y-8 bg-bg p-6 text-text">
      <div className="border-b border-border pb-4">
        <Typography variant="display-28" color="text">
          Scale Benchmark
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Evaluating optical centering, vector sharp rendering, and dot
          legibility across critical platform resolutions.
        </Typography>
      </div>

      <div className="space-y-6">
        {sizes.map(({ size, label, target, rx }) => (
          <div
            key={size}
            data-testid={`scale-bench-${size}`}
            className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-6">
              {/* Scaled Preview Box */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-button border border-border bg-bg p-2">
                <div
                  style={{
                    width: Math.min(size, 64),
                    height: Math.min(size, 64),
                  }}
                  className="flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 1024 1024"
                    className="h-full w-full"
                    xmlns="http://www.w3.org/2000/svg"
                    data-testid={`scale-svg-${size}`}
                  >
                    <rect width="1024" height="1024" rx={rx} fill="#0F5C43" />
                    <g transform="translate(281.5, 797.5) scale(0.79)">
                      <path fill="#FFFFFF" d={ICON_K_PATH_D} />
                      <circle
                        cx="439"
                        cy="-484"
                        r={size === 16 ? 90 : 75}
                        fill="#34C88A"
                      />
                    </g>
                  </svg>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-body-14-medium text-text">
                    {label}
                  </span>
                  <span className="rounded-chip border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-text-muted">
                    rx {rx}
                  </span>
                </div>
                <div className="mt-1 text-caption-12 text-text-muted">
                  {target}
                </div>
              </div>
            </div>

            <div className="text-right text-caption-12 text-text-muted sm:max-w-xs">
              {size >= 180 &&
                "Optimal for high-density app stores and retina touch targets."}
              {size === 48 &&
                "Crisp rasterization for standard tab favicons and PWA icons."}
              {size === 32 &&
                "Dot maintains crisp optical separation from the shortened arm."}
              {size === 16 && (
                <span className="font-medium text-brand-text">
                  At 16px, dot radius expands slightly to ensure zero
                  pixel-bleed into arm.
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Component Story 4: DosAndDonts
// -----------------------------------------------------------------------------
function DosAndDontsStory() {
  const cards = [
    {
      type: "do",
      title: "DO: Use Approved Background Surfaces",
      desc: "Place the light wordmark on color/surface or color/bg, and the dark wordmark on #0F5C43 (brand-strong).",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button border border-border bg-surface p-4">
          <div className="w-48">
            <WordmarkVector variant="light" />
          </div>
        </div>
      ),
    },
    {
      type: "dont",
      title: "DON'T: Recolor Letterforms or Dot",
      desc: "Never change the white 'k' or green dot colors (e.g. green 'k' or white dot). The dot is strictly the only green accent.",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button bg-[#0F5C43] p-4">
          <svg viewBox="0 0 1024 1024" className="h-20 w-20">
            <rect width="1024" height="1024" rx="224" fill="#0F5C43" />
            <g transform="translate(281.5, 797.5) scale(0.79)">
              {/* Unauthorized green k and white dot */}
              <path fill="#1E9E6A" d={ICON_K_PATH_D} />
              <circle cx="439" cy="-484" r="75" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      ),
    },
    {
      type: "dont",
      title: "DON'T: Distort, Stretch, or Rotate",
      desc: "Never squash, stretch, skew, or rotate the wordmark or app icon. Maintain the strict 2598:933 and 1:1 aspect ratios.",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button border border-border bg-surface p-4">
          <div className="w-56 scale-x-125 scale-y-75 transform">
            <WordmarkVector variant="light" />
          </div>
        </div>
      ),
    },
    {
      type: "dont",
      title: "DON'T: Place on Busy Photos or Low Contrast",
      desc: "Never overlay wordmarks on photographic imagery, gradients, or non-tokenized backgrounds lacking WCAG AA contrast.",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button bg-linear-to-r from-amber-500 via-rose-500 to-purple-600 p-4">
          <div className="w-48 opacity-70">
            <WordmarkVector variant="light" />
          </div>
        </div>
      ),
    },
    {
      type: "dont",
      title: "DON'T: Use Outlines, Drop Shadows, or Gradients",
      desc: "The logo consists of exactly 2 flat shapes. Never add drop shadows, outer glows, strokes, or gradient fills.",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button border border-border bg-surface p-4">
          <div className="w-48 filter-[drop-shadow(0_8px_12px_rgba(239,68,68,0.7))]">
            <WordmarkVector variant="light" />
          </div>
        </div>
      ),
    },
    {
      type: "dont",
      title: "DON'T: Substitute with Live Text 'Krew •'",
      desc: "Never type 'Krew •' or 'krew.' in standard fonts as a header logo. Always use the master vector SVG.",
      preview: (
        <div className="flex h-32 w-full items-center justify-center rounded-button border border-border bg-surface p-4">
          <span className="font-serif text-2xl font-bold tracking-widest text-text line-through">
            Krew •
          </span>
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-full space-y-8 bg-bg p-6 text-text">
      <div className="border-b border-border pb-4">
        <Typography variant="display-28" color="text">
          Brand Usage: Do's and Don'ts
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Protecting brand integrity with strict visual constraints and
          prohibited anti-patterns.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => {
          const isDo = c.type === "do"
          return (
            <div
              key={i}
              data-testid={`usage-card-${c.type}-${i}`}
              className={`flex flex-col rounded-card border bg-surface p-5 shadow-sm ${
                isDo ? "border-brand" : "border-status-rejected/40"
              }`}
            >
              <div className="flex items-center justify-between pb-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-chip px-2.5 py-0.5 text-caption-12 font-semibold ${
                    isDo
                      ? "bg-brand-soft text-brand-text"
                      : "bg-status-rejected-bg text-status-rejected"
                  }`}
                >
                  {isDo ? "✓ APPROVED (DO)" : "✕ PROHIBITED (DON'T)"}
                </span>
              </div>

              <div className="my-3 overflow-hidden rounded-button border border-border">
                {c.preview}
              </div>

              <Typography
                as="h2"
                variant="body-14-medium"
                color="text"
                className="mt-2"
              >
                {c.title}
              </Typography>
              <Typography
                as="p"
                variant="caption-12"
                color="text-muted"
                className="mt-1"
              >
                {c.desc}
              </Typography>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Storybook Meta & Play Tests
// -----------------------------------------------------------------------------
const meta: Meta = {
  title: "Foundations/Brand",
  parameters: {
    layout: "fullscreen",
  },
}

export default meta

export const Wordmark: StoryObj = {
  render: () => <WordmarkStory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    // Assert cards mount
    const lightCard = canvas.getByTestId("wordmark-light-card")
    const darkCard = canvas.getByTestId("wordmark-dark-card")
    expect(lightCard).toBeInTheDocument()
    expect(darkCard).toBeInTheDocument()

    // Assert master SVG image assets mount without error
    await expectImageLoaded(canvas.getByTestId("master-wordmark-light-asset"))
    await expectImageLoaded(canvas.getByTestId("master-wordmark-dark-asset"))

    // Assert vector renders
    const lightVector = canvas.getByTestId("brand-wordmark-vector-light")
    expect(lightVector).toBeInTheDocument()
  },
}

export const AppIcons: StoryObj = {
  render: () => <AppIconsStory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    const roundedCard = canvas.getByTestId("app-icon-card-rounded")
    const squareCard = canvas.getByTestId("app-icon-card-square")
    const adaptiveCard = canvas.getByTestId("app-icon-card-adaptive-foreground")
    const monoCard = canvas.getByTestId("app-icon-card-monochrome")

    expect(roundedCard).toBeInTheDocument()
    expect(squareCard).toBeInTheDocument()
    expect(adaptiveCard).toBeInTheDocument()
    expect(monoCard).toBeInTheDocument()

    // Assert master SVG asset images mount cleanly
    const masterAssets = canvasElement.querySelectorAll(
      '[data-testid^="master-icon-asset-"]'
    )
    expect(masterAssets.length).toBe(4)
    for (const asset of masterAssets) await expectImageLoaded(asset)
  },
}

export const ScaleBench: StoryObj = {
  render: () => <ScaleBenchStory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const criticalSizes = [1024, 512, 180, 48, 32, 16]

    for (const size of criticalSizes) {
      const benchItem = canvas.getByTestId(`scale-bench-${size}`)
      expect(benchItem).toBeInTheDocument()
      const svg = canvas.getByTestId(`scale-svg-${size}`)
      expect(svg).toBeInTheDocument()
    }
  },
}

export const DosAndDonts: StoryObj = {
  render: () => <DosAndDontsStory />,
  play: async ({ canvasElement }) => {
    const doCards = canvasElement.querySelectorAll(
      '[data-testid^="usage-card-do-"]'
    )
    const dontCards = canvasElement.querySelectorAll(
      '[data-testid^="usage-card-dont-"]'
    )
    expect(doCards.length).toBeGreaterThanOrEqual(1)
    expect(dontCards.length).toBeGreaterThanOrEqual(5)
  },
}

export const IndigoTheme: StoryObj = {
  render: () => <WordmarkStory />,
  globals: {
    themeName: "indigo",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByTestId("wordmark-light-card")).toBeInTheDocument()
    expect(canvas.getByTestId("wordmark-dark-card")).toBeInTheDocument()
  },
}

export const GoibiboTheme: StoryObj = {
  render: () => <WordmarkStory />,
  globals: {
    themeName: "goibibo",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByTestId("wordmark-light-card")).toBeInTheDocument()
    expect(canvas.getByTestId("wordmark-dark-card")).toBeInTheDocument()
  },
}

export const AirbnbTheme: StoryObj = {
  render: () => <WordmarkStory />,
  globals: {
    themeName: "airbnb",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByTestId("wordmark-light-card")).toBeInTheDocument()
    expect(canvas.getByTestId("wordmark-dark-card")).toBeInTheDocument()
  },
}

export const OceanTheme: StoryObj = {
  render: () => <WordmarkStory />,
  globals: {
    themeName: "ocean",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByTestId("wordmark-light-card")).toBeInTheDocument()
    expect(canvas.getByTestId("wordmark-dark-card")).toBeInTheDocument()
  },
}

export const VioletTheme: StoryObj = {
  render: () => <WordmarkStory />,
  globals: {
    themeName: "violet",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByTestId("wordmark-light-card")).toBeInTheDocument()
    expect(canvas.getByTestId("wordmark-dark-card")).toBeInTheDocument()
  },
}
