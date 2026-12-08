import { createContext, useContext } from "react"
import type { FigureNote } from "@/components/work/claude/figure-notes"

/**
 * Somewhere else for a figure's notes to go. A figure shown inside one
 * (the thread project's full-screen demo) does not draw its notes as cards
 * beside itself: each is handed over as its demo cursor gets to it, to be
 * said there (as messages in a small thread beside the figure). Inside one
 * the guided tour and the annotations are on whatever the visitor's own
 * settings say, since the notes there are the point.
 */
export type NoteSink = {
  /** The notes just come up: one as the cursor tells it, or all at once. */
  tell: (notes: Array<FigureNote>) => void
}

const Sink = createContext<NoteSink | null>(null)
export const NoteSinkProvider = Sink.Provider
export const useNoteSink = () => useContext(Sink)
