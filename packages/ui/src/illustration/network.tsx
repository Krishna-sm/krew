import {
  ART_BOX,
  circleBox,
  type ConnectionStatus,
  RADAR,
  SIGNAL_HUNT,
  UNPLUGGED_DOT,
} from "@krew/ui-shared/state-illustration"
import { krewMark } from "@krew/ui-shared/tokens"

import {
  AbsentDot,
  Dot,
  Mark,
  Moving,
  ROLE,
  Socket,
  StateArt,
  type StateIllustrationProps,
} from "./kit"

export interface ConnectionIllustrationProps extends StateIllustrationProps {
  status?: ConnectionStatus
}

const SPRING_EASE = "cubic-bezier(0.34, 1.56, 0.64, 1)"

export function SignalHuntIllustration({
  status = "offline",
  className,
}: ConnectionIllustrationProps) {
  const scene = SIGNAL_HUNT
  const online = status === "online"
  const signal = online ? ROLE.brand : ROLE.muted

  return (
    <StateArt className={className}>
      <Mark mark={scene.mark} />
      {online ? (
        <Dot circle={scene.dot} fill={krewMark.dot} />
      ) : (
        <Moving
          name="krew-signal-dim"
          loop={scene.dim}
          box={circleBox(scene.dot)}
        >
          <AbsentDot circle={scene.dot} />
        </Moving>
      )}
      <Dot circle={scene.base} fill={signal} />
      {scene.arcs.map((arc, i) => {
        const path = (
          <path
            d={arc.d}
            fill="none"
            strokeWidth={scene.arcStrokeWidth}
            strokeLinecap="round"
            style={{ stroke: signal }}
          />
        )
        if (online) return <g key={arc.d}>{path}</g>
        const loop =
          status === "reconnecting"
            ? { ...arc.loop, durationMs: scene.reconnectingDurationMs }
            : arc.loop
        return (
          <Moving
            key={arc.d}
            name={`krew-signal-arc-${i}`}
            loop={loop}
            box={ART_BOX}
          >
            {path}
          </Moving>
        )
      })}
    </StateArt>
  )
}

export function UnpluggedDotIllustration({
  status = "offline",
  className,
}: ConnectionIllustrationProps) {
  const scene = UNPLUGGED_DOT
  const online = status === "online"
  const { looseDot, reconnect } = scene

  return (
    <StateArt className={className}>
      <Mark mark={scene.mark} />
      <g
        style={{
          opacity: online ? 0 : 1,
          transition: "opacity 200ms ease",
        }}
      >
        <Socket circle={scene.socket} />
        {scene.tethers.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={scene.tetherDash}
            style={{ stroke: ROLE.muted }}
          />
        ))}
      </g>
      <g
        style={{
          transformBox: "view-box",
          transformOrigin: `${looseDot.cx}px ${looseDot.cy}px`,
          translate: online ? `${reconnect.x}px ${reconnect.y}px` : "0px 0px",
          scale: online ? String(reconnect.scale) : "1",
          transition: `translate 550ms ${SPRING_EASE}, scale 550ms ${SPRING_EASE}`,
        }}
      >
        {online ? (
          <Dot circle={looseDot} fill={krewMark.dot} />
        ) : (
          <Moving
            name="krew-unplugged-bob"
            loop={scene.bob}
            box={scene.looseBox}
          >
            <Dot circle={looseDot} fill={krewMark.dot} />
          </Moving>
        )}
      </g>
    </StateArt>
  )
}

export function RadarIllustration({
  status = "offline",
  className,
}: ConnectionIllustrationProps) {
  const scene = RADAR
  const online = status === "online"

  return (
    <StateArt className={className}>
      {scene.rings.map((loop, i) => (
        <Moving
          key={loop.delayMs}
          name={`krew-radar-ring-${i}`}
          loop={loop}
          box={scene.ringBox}
        >
          <circle
            cx={scene.ring.cx}
            cy={scene.ring.cy}
            r={scene.ring.r}
            fill="none"
            strokeWidth={1.5}
            style={{ stroke: online ? ROLE.brand : ROLE.muted }}
          />
        </Moving>
      ))}
      <Mark mark={scene.mark} />
      {online ? (
        <Dot circle={scene.dot} fill={krewMark.dot} />
      ) : (
        <AbsentDot circle={scene.dot} />
      )}
    </StateArt>
  )
}
