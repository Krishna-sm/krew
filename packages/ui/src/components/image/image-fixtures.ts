import { colors, type ColorName } from "@krew/ui-shared/tokens"

type Scene = { sky: ColorName; hill: ColorName }

const DEFAULT_SCENE: Scene = { sky: "accent-blue-soft", hill: "accent-blue" }

const SCENES: Scene[] = [
  DEFAULT_SCENE,
  { sky: "brand-soft", hill: "brand" },
  { sky: "accent-orange-soft", hill: "accent-orange" },
  { sky: "accent-violet-soft", hill: "accent-violet" },
  { sky: "accent-pink-soft", hill: "accent-pink" },
]

function toDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function scene(index: number, width = 640, height = 360) {
  const { sky, hill } = SCENES[index % SCENES.length] ?? DEFAULT_SCENE
  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="100%" height="100%" fill="${colors[sky].light}"/>` +
      `<circle cx="${width * 0.75}" cy="${height * 0.3}" r="${height * 0.12}" fill="${colors[hill].light}"/>` +
      `<path d="M0 ${height} L${width * 0.35} ${height * 0.45} L${width * 0.6} ${height * 0.75} L${width * 0.75} ${height * 0.6} L${width} ${height} Z" fill="${colors[hill].light}" opacity="0.7"/>` +
      `</svg>`
  )
}

export function portrait(index: number) {
  const { sky, hill } = SCENES[index % SCENES.length] ?? DEFAULT_SCENE
  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">` +
      `<rect width="128" height="128" fill="${colors[sky].light}"/>` +
      `<circle cx="64" cy="52" r="24" fill="${colors[hill].light}"/>` +
      `<ellipse cx="64" cy="124" rx="44" ry="36" fill="${colors[hill].light}"/>` +
      `</svg>`
  )
}

export const LANDSCAPE = scene(0)
export const DOCUMENT = scene(1, 300, 400)
export const BROKEN_SRC = "data:image/png;base64,bm90LWFuLWltYWdl"

export const PEOPLE = [
  "Aarav Sharma",
  "Priya Nair",
  "Rahul Verma",
  "Sneha Iyer",
  "Vikram Rao",
  "Ananya Gupta",
  "Kabir Mehta",
  "Meera Joshi",
]
