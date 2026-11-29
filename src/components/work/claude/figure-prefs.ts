import { useSyncExternalStore } from "react"

/**
 * What a visitor has switched off on the docs' figures (the settings menu
 * in the bar, `FigureSettings`; Leo, 2026-11-29: "the option to turn off
 * annotations and demo cursors"): the demo cursors that try the figures
 * out, and the annotations their steps bring up. Both are on to start with.
 * The pick is kept in the browser (`localStorage` key `figures`), so it
 * holds from page to page and visit to visit.
 */
export type FigurePrefs = {
  /** The demo cursors play (src/components/work/claude/demo-cursor.tsx). */
  cursors: boolean
  /** The annotations show (a step's `note`). */
  notes: boolean
}

const KEY = "figures"
const DEFAULT: FigurePrefs = { cursors: true, notes: true }

let prefs = DEFAULT
let loaded = false
const listeners = new Set<() => void>()

function load() {
  loaded = true
  try {
    const kept = JSON.parse(
      localStorage.getItem(KEY) ?? "null"
    ) as Partial<FigurePrefs> | null
    if (kept)
      prefs = {
        cursors: kept.cursors !== false,
        notes: kept.notes !== false,
      }
  } catch {
    // Nothing kept, or storage is off: the defaults.
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Switches one of them, and keeps the pick. */
export function setFigurePref(key: keyof FigurePrefs, on: boolean) {
  prefs = { ...prefs, [key]: on }
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    // Kept in memory for this page view.
  }
  listeners.forEach((listener) => listener())
}

/** The picks as they stand; the defaults on the server and until the page is running. */
export const useFigurePrefs = () =>
  useSyncExternalStore(
    subscribe,
    () => {
      if (!loaded) load()
      return prefs
    },
    () => DEFAULT
  )
