import { useSyncExternalStore } from "react"

/**
 * What a visitor has picked for the docs' figures (the menu in the bar,
 * `FigureSettings`): whether they are guided. Guided, which is how they
 * start, a demo cursor tries each figure out and its notes come up one at
 * a time as it goes. Not guided, there is no cursor and a figure's notes
 * are all set out at once, numbered on its parts and listed under it
 * (Leo, 2026-11-29: the cursors and the annotations "should be grouped
 * into 'animated' or 'guided' or something, 1 toggle, on by default,
 * toggled off should show all the notes at once neatly"; for a few hours
 * they were two switches). The pick is kept in the browser (`localStorage`
 * key `figures`), so it holds from page to page and visit to visit.
 */
export type FigurePrefs = {
  /** The demo cursors play and tell the notes one at a time. */
  guided: boolean
}

const KEY = "figures"
const DEFAULT: FigurePrefs = { guided: true }

let prefs = DEFAULT
let loaded = false
const listeners = new Set<() => void>()

function load() {
  loaded = true
  try {
    const kept = JSON.parse(
      localStorage.getItem(KEY) ?? "null"
    ) as Partial<FigurePrefs> | null
    if (kept?.guided === false) prefs = { guided: false }
  } catch {
    // Nothing kept, or storage is off: the default.
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Turns the guided tour on or off, and keeps the pick. */
export function setGuided(on: boolean) {
  prefs = { guided: on }
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    // Kept in memory for this page view.
  }
  listeners.forEach((listener) => listener())
}

/** The pick as it stands; the default on the server and until the page is running. */
export const useFigurePrefs = () =>
  useSyncExternalStore(
    subscribe,
    () => {
      if (!loaded) load()
      return prefs
    },
    () => DEFAULT
  )
