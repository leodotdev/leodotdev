import { createContext, useContext } from "react"
import type { GsTheme } from "@/components/work/goldsky/app"

/**
 * The app's theme on /work/goldsky: the Figma file draws both views in
 * light and in dark (a section of its own, "Dark"), so the figures can be
 * either, picked with the two dots in the bar. Light is the default, the
 * one the file puts first.
 */
export const GS_THEMES: Array<{ id: GsTheme; name: string; swatch: string }> = [
  { id: "light", name: "Light", swatch: "#ffffff" },
  { id: "dark", name: "Dark", swatch: "#111113" },
]

export const GsThemeContext = createContext<GsTheme>("light")

export const useGsTheme = () => useContext(GsThemeContext)
