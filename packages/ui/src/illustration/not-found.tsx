import {
  ART_BOX,
  FALLEN_DOT,
  WANDERING_PERIOD,
} from "@krew/ui-shared/state-illustration"
import * as React from "react"
import {
  Dot,
  Mark,
  Moving,
  ROLE,
  Socket,
  SparkleShape,
  StateArt,
  type StateIllustrationProps,
  Wordmark,
} from "./kit"

export function NotFoundIllustration({ className }: StateIllustrationProps) {
  const reactId = React.useId().replace(/:/g, "")
  const glowId = `krew-404-glow-${reactId}`

  return (
    <StateArt className={className}>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <style>{`
        @keyframes krew-404-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes krew-404-float-rev {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(3px); }
        }
        @keyframes krew-404-pulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        .krew-404-anim-float {
          animation: krew-404-float 4s ease-in-out infinite;
        }
        .krew-404-anim-float-rev {
          animation: krew-404-float-rev 4.5s ease-in-out infinite;
        }
        .krew-404-anim-pulse {
          animation: krew-404-pulse 2.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .krew-404-anim-float,
          .krew-404-anim-float-rev,
          .krew-404-anim-pulse {
            animation: none !important;
          }
        }
      `}</style>

      {/* Ambient Radial Aura */}
      <circle cx="120" cy="90" r="76" fill={`url(#${glowId})`} />

      {/* Subtle Matrix Tech Grid Dots */}
      {[
        [40, 24],
        [80, 24],
        [160, 24],
        [200, 24],
        [40, 156],
        [80, 156],
        [160, 156],
        [200, 156],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="1.5"
          fill="var(--border)"
          opacity="0.6"
        />
      ))}

      {/* Base Browser / Document Card */}
      <g>
        {/* Soft shadow layer */}
        <rect
          x="38"
          y="34"
          width="164"
          height="112"
          rx="12"
          fill="var(--overlay)"
          opacity="0.05"
        />
        {/* Card Face */}
        <rect
          x="36"
          y="30"
          width="168"
          height="114"
          rx="12"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />

        {/* Window Header Bar */}
        <line
          x1="36"
          y1="56"
          x2="204"
          y2="56"
          stroke="var(--border)"
          strokeWidth="1"
        />

        {/* Window Control Dots */}
        <circle cx="48" cy="43" r="2.5" fill="var(--border)" />
        <circle cx="56" cy="43" r="2.5" fill="var(--border)" />
        <circle cx="64" cy="43" r="2.5" fill="var(--border)" />

        {/* URL / Search slug pill */}
        <rect
          x="80"
          y="38"
          width="88"
          height="10"
          rx="5"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <circle cx="86" cy="43" r="2" fill="var(--text-muted)" opacity="0.5" />
        <line
          x1="92"
          y1="43"
          x2="128"
          y2="43"
          stroke="var(--border)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Left Content Skeleton Hierarchy */}
      <rect
        x="50"
        y="72"
        width="48"
        height="6"
        rx="3"
        fill="var(--brand)"
        opacity="0.85"
      />
      <rect x="50" y="84" width="36" height="4" rx="2" fill="var(--border)" />
      <rect
        x="50"
        y="94"
        width="44"
        height="4"
        rx="2"
        fill="var(--border)"
        opacity="0.7"
      />
      <rect
        x="50"
        y="104"
        width="28"
        height="4"
        rx="2"
        fill="var(--border)"
        opacity="0.7"
      />
      <rect
        x="50"
        y="114"
        width="38"
        height="4"
        rx="2"
        fill="var(--border)"
        opacity="0.5"
      />

      {/* Right: The Missing / 404 Slot */}
      <rect
        x="108"
        y="68"
        width="82"
        height="62"
        rx="8"
        fill="var(--brand-soft)"
        fillOpacity="0.4"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Blueprint Corner Crosshairs */}
      <path
        d="M 113 74 H 117 M 113 74 V 78"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M 185 74 H 181 M 185 74 V 78"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M 113 124 H 117 M 113 124 V 120"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M 185 124 H 181 M 185 124 V 120"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Floating Magnifying Lens */}
      <g
        className="krew-404-anim-float"
        style={{ transformOrigin: "149px 99px" }}
      >
        <circle cx="150" cy="100" r="14" fill="var(--overlay)" opacity="0.08" />
        <circle
          cx="149"
          cy="99"
          r="14"
          fill="var(--surface)"
          stroke="var(--brand)"
          strokeWidth="2"
        />
        <circle
          cx="149"
          cy="99"
          r="10"
          fill="none"
          stroke="var(--brand-soft)"
          strokeWidth="1"
        />
        <line
          x1="159"
          y1="109"
          x2="171"
          y2="121"
          stroke="var(--brand)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Reticle Target */}
        <line
          x1="145"
          y1="99"
          x2="153"
          y2="99"
          stroke="var(--brand)"
          strokeWidth="1"
          opacity="0.6"
        />
        <line
          x1="149"
          y1="95"
          x2="149"
          y2="103"
          stroke="var(--brand)"
          strokeWidth="1"
          opacity="0.6"
        />
        <circle
          cx="149"
          cy="99"
          r="2.5"
          fill="var(--brand)"
          className="krew-404-anim-pulse"
        />
      </g>

      {/* Floating 404 Status Pill (Top Right) */}
      <g
        className="krew-404-anim-float-rev"
        style={{ transformOrigin: "172px 25px" }}
      >
        <rect
          x="144"
          y="15"
          width="56"
          height="22"
          rx="11"
          fill="var(--surface)"
          stroke="var(--brand)"
          strokeWidth="1.5"
        />
        <circle
          cx="154"
          cy="26"
          r="2.5"
          fill="var(--brand)"
          className="krew-404-anim-pulse"
        />
        <text
          x="176"
          y="30"
          fill="var(--text)"
          fontSize="11"
          fontWeight="700"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.05em"
          textAnchor="middle"
        >
          404
        </text>
      </g>

      {/* Decorative Minimal Sparkles */}
      <path
        d="M 28 64 Q 28 69 23 69 Q 28 69 28 74 Q 28 69 33 69 Q 28 69 28 64 Z"
        fill="var(--brand)"
        opacity="0.75"
        className="krew-404-anim-pulse"
      />
      <path
        d="M 212 128 Q 212 132 208 132 Q 212 132 212 136 Q 212 132 216 132 Q 212 132 212 128 Z"
        fill="var(--brand)"
        opacity="0.65"
        className="krew-404-anim-pulse"
      />
    </StateArt>
  )
}

export const FourOhFourIllustration = NotFoundIllustration

export function FallenDotIllustration({ className }: StateIllustrationProps) {
  const scene = FALLEN_DOT
  const { tilt, floor, shadow } = scene
  const tilted = `rotate(${tilt.angle} ${tilt.cx} ${tilt.cy})`

  return (
    <StateArt className={className}>
      <g transform={tilted}>
        <Mark mark={scene.mark} />
      </g>
      <Moving name="krew-fallen-blink" loop={scene.blink} box={ART_BOX}>
        <g transform={tilted}>
          <Socket circle={scene.socket} />
        </g>
      </Moving>
      <line
        {...floor}
        strokeWidth={2}
        strokeLinecap="round"
        style={{ stroke: ROLE.border }}
      />
      <Moving name="krew-fallen-roll" loop={scene.roll} box={scene.rollBox}>
        <ellipse {...shadow} style={{ fill: ROLE.text, opacity: 0.12 }} />
        <Dot circle={scene.dot} fill={ROLE.brand} />
      </Moving>
    </StateArt>
  )
}

export function WanderingPeriodIllustration({
  className,
}: StateIllustrationProps) {
  const scene = WANDERING_PERIOD

  return (
    <StateArt className={className}>
      <Wordmark wordmark={scene.wordmark} />
      <Socket circle={scene.socket} />
      <path
        d={scene.trail}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={scene.trailDash}
        style={{ stroke: ROLE.muted, opacity: 0.7 }}
      />
      <SparkleShape name="krew-wander-sparkle" sparkle={scene.sparkle} />
      <Moving name="krew-wander" loop={scene.wander} box={scene.dotBox}>
        <Dot circle={scene.dot} fill={ROLE.brand} />
      </Moving>
    </StateArt>
  )
}
