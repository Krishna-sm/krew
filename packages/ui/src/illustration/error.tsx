import * as React from "react"
import { StateArt, type StateIllustrationProps } from "./kit"

export function ErrorIllustration({ className }: StateIllustrationProps) {
  const reactId = React.useId().replace(/:/g, "")
  const glowId = `krew-err-glow-${reactId}`

  return (
    <StateArt className={className}>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor="var(--status-rejected)"
            stopOpacity="0.16"
          />
          <stop
            offset="100%"
            stopColor="var(--status-rejected)"
            stopOpacity="0"
          />
        </radialGradient>
      </defs>

      <style>{`
        @keyframes krew-err-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes krew-err-pulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.95; }
        }
        @keyframes krew-err-spark {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        .krew-err-anim-float {
          animation: krew-err-float 4s ease-in-out infinite;
        }
        .krew-err-anim-pulse {
          animation: krew-err-pulse 2.2s ease-in-out infinite;
        }
        .krew-err-anim-spark {
          animation: krew-err-spark 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .krew-err-anim-float,
          .krew-err-anim-pulse,
          .krew-err-anim-spark {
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

      {/* Base Server / Console Card */}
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

        {/* Window / Console Header */}
        <line
          x1="36"
          y1="56"
          x2="204"
          y2="56"
          stroke="var(--border)"
          strokeWidth="1"
        />

        {/* Header Terminal Status Dots */}
        <circle cx="48" cy="43" r="3" fill="var(--status-rejected)" />
        <circle cx="58" cy="43" r="3" fill="var(--border)" />
        <circle cx="68" cy="43" r="3" fill="var(--border)" />

        {/* Header Breadcrumb / Terminal prompt */}
        <rect
          x="82"
          y="38"
          width="64"
          height="10"
          rx="5"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <line
          x1="88"
          y1="43"
          x2="128"
          y2="43"
          stroke="var(--text-muted)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>

      {/* Left Circuit Path */}
      <line
        x1="50"
        y1="88"
        x2="88"
        y2="88"
        stroke="var(--border)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle
        cx="88"
        cy="88"
        r="4.5"
        fill="var(--surface)"
        stroke="var(--text-muted)"
        strokeWidth="1.5"
      />
      <circle cx="88" cy="88" r="1.5" fill="var(--text-muted)" />

      {/* Right Circuit Path */}
      <line
        x1="152"
        y1="88"
        x2="190"
        y2="88"
        stroke="var(--border)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle
        cx="152"
        cy="88"
        r="4.5"
        fill="var(--surface)"
        stroke="var(--text-muted)"
        strokeWidth="1.5"
      />
      <circle cx="152" cy="88" r="1.5" fill="var(--text-muted)" />

      {/* Severed Signal Sparks */}
      <g className="krew-err-anim-spark">
        <path
          d="M 94 80 L 98 85 L 95 88"
          fill="none"
          stroke="var(--status-rejected)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 146 96 L 142 91 L 145 88"
          fill="none"
          stroke="var(--status-rejected)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Elevated Warning Crest / Shield (Floating) */}
      <g
        className="krew-err-anim-float"
        style={{ transformOrigin: "120px 88px" }}
      >
        {/* Soft aura pulse ring */}
        <circle
          cx="120"
          cy="88"
          r="26"
          fill="var(--status-rejected-bg)"
          className="krew-err-anim-pulse"
        />
        {/* Warning Badge Shield (rounded diamond / circle) */}
        <circle
          cx="120"
          cy="88"
          r="19"
          fill="var(--surface)"
          stroke="var(--status-rejected)"
          strokeWidth="2"
        />
        <circle
          cx="120"
          cy="88"
          r="15"
          fill="var(--status-rejected-bg)"
          fillOpacity="0.5"
        />

        {/* Exclamation Symbol */}
        <line
          x1="120"
          y1="78"
          x2="120"
          y2="89"
          stroke="var(--status-rejected)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="120" cy="96" r="1.5" fill="var(--status-rejected)" />
      </g>

      {/* Floating Status Pill (Top Right) */}
      <g
        className="krew-err-anim-float"
        style={{
          transformOrigin: "172px 24px",
          animationDelay: "-2s",
        }}
      >
        <rect
          x="142"
          y="16"
          width="62"
          height="22"
          rx="11"
          fill="var(--status-rejected-bg)"
          stroke="var(--status-rejected)"
          strokeWidth="1.2"
        />
        <circle
          cx="153"
          cy="27"
          r="2.5"
          fill="var(--status-rejected)"
          className="krew-err-anim-pulse"
        />
        <text
          x="176"
          y="31"
          fill="var(--status-rejected)"
          fontSize="10"
          fontWeight="700"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.06em"
          textAnchor="middle"
        >
          ERROR
        </text>
      </g>

      {/* Lower Telemetry Skeleton Readout Lines */}
      <rect
        x="50"
        y="120"
        width="54"
        height="4"
        rx="2"
        fill="var(--border)"
        opacity="0.6"
      />
      <rect
        x="136"
        y="120"
        width="54"
        height="4"
        rx="2"
        fill="var(--border)"
        opacity="0.6"
      />
    </StateArt>
  )
}
