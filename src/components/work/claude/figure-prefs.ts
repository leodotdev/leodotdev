import { useSyncExternalStore } from "react"

/**
 * What a visitor has picked for the docs' figures (the menu in the bar,
 * `FigureSettings`), both on to start with:
 *
 * - the guided tour: a demo cursor tries each figure out, and its notes
 *   come up one at a time as it goes. Off, there is no cursor, and the
 *   notes of the figure being read all show at once;
 * - the annotations: the notes themselves, cards with an arrow to their
 *   part. Off, the cursor (if the tour is on) plays without stopping to
 *   say anything.
 *
 * (Leo, 2026-11-29. They were two switches, then one, "Guided tour", whose
 * off state set the notes out as a numbered list under each figure; then
 * he asked to "keep arrows and annotation cards in gutters or overlaid
 * when guided tour is off" and for "an annotations toggle".) The picks are
 * kept in the browser (`localStorage` key `figures`), so they hold from
 * page to page and visit to visit.
 */
export type FigurePrefs = {
  /** The demo cursors play and tell the notes one at a time. */
  guided: boolean
  /** The notes show. */
  notes: boolean
  /**
   * A figure that shows an app in a browser's window draws the browser's
   * bar over it (`BrowserBar`; the Sticker Tool's figures, to start with).
   */
  chrome: boolean
  /**
   * A figure drawn at 80% is drawn at its full size, where the window has
   * the room (Leo, 2026-12-02: "the option to scale back up to 100 from
   * 80"). Off to start with.
   */
  full: boolean
}

const KEY = "figures"
const DEFAULT: FigurePrefs = {
  guided: true,
  notes: true,
  chrome: true,
  full: false,
}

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
        guided: kept.guided !== false,
        notes: kept.notes !== false,
        chrome: kept.chrome !== false,
        full: kept.full === true,
      }
  } catch {
    // Nothing kept, or storage is off: the default.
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

/** The picks as they stand; the default on the server and until the page is running. */
export const useFigurePrefs = () =>
  useSyncExternalStore(
    subscribe,
    () => {
      if (!loaded) load()
      return prefs
    },
    () => DEFAULT
  )
