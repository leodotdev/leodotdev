import { createContext, useContext } from "react"

/**
 * The app's theme on /work/internal: the Figma file draws every view twice,
 * dark and light, so the figures can be either. Picked with the two dots
 * in the bar; the site's own theme is separate. Dark is the default, the
 * one the file puts first.
 */
export type IntTheme = "dark" | "light"

export const INT_THEMES: Array<{ id: IntTheme; name: string; swatch: string }> =
  [
    { id: "dark", name: "Dark", swatch: "#111113" },
    { id: "light", name: "Light", swatch: "#ffffff" },
  ]

export const IntThemeContext = createContext<IntTheme>("dark")

export const useIntTheme = () => useContext(IntThemeContext)
