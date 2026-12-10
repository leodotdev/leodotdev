import { createContext, useContext } from "react"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import type { FigureNote } from "@/components/work/claude/figure-notes"

/**
 * Somewhere else for a figure's notes to go. A figure shown inside one
 * (the thread project's full-screen demo) does not draw its notes as cards
 * beside itself: each is handed over as its demo cursor gets to it, to be
 * said there (as messages in a small thread beside the figure). Inside one
 * the guided tour and the annotations are on whatever the visitor's own
 * settings say, since the notes there are the point.
 */
/** A note to keep beside a part for as long as it shows, and what it is
    about, as a selector inside the part. */
export type Pin = {
  title: string
  text: string
  on: string
  /** A number or the like before the title. */
  mark?: string
  /** The gutter it goes in, where the part says. */
  side?: "left" | "right"
}

export type NoteSink = {
  /** The notes just come up: one as the cursor tells it, or all at once. */
  tell: (notes: Array<FigureNote>) => void
  /**
   * Nothing is said at all: the demo cursor plays without stopping for its
   * notes, and nothing is picked out by the spotlight (the Stage, whose
   * paragraphs under it tell the story instead).
   */
  quiet?: boolean
  /**
   * The notes are still drawn as cards, as well as told here, but on the
   * figure itself, each beside its part, never out in the window's
   * gutters (a project on the Stage that keeps its annotations: what is
   * beside the Stage is the lists' column, not a gutter).
   */
  cards?: boolean
  /**
   * No demo cursor plays at all (a part of the Stage's preview that is
   * not the one being shown: its turn comes).
   */
  still?: boolean
  /**
   * How far the demo cursor is through its steps: called as it sets off
   * for step `at` of `of`, and with `at` equal to `of` as a round ends
   * (the Stage's timeline, which fills as the cursor goes).
   */
  step?: (at: number, of: number) => void
  /**
   * A round's steps as the holder wants them played: the figure's own,
   * with steps of the holder's added (`out` steps, which `reach` takes).
   */
  weave?: (steps: Array<DemoStep>) => Array<DemoStep>
  /**
   * An `out` step: the cursor has left the figure at this point of the
   * window and the holder takes it from there, to a control of its own.
   * Resolves when the figure's cursor may carry on.
   */
  reach?: (what: string, from: { x: number; y: number }) => Promise<void>
  /**
   * Takes a part's notes all at once, to keep beside it for as long as it
   * shows (the Stage: still notes in its gutters, each with an arrow).
   */
  pins?: (pins: Array<Pin>) => void
  /** The stop the cursor is on (`stop` on a `DemoStep`), as it gets there. */
  stop?: (name: string) => void
  /**
   * Takes the cursor's way to a stop by its name, for the holder to call;
   * returns what takes it back.
   */
  jumps?: (go: (name: string) => void) => () => void
}

const Sink = createContext<NoteSink | null>(null)
export const NoteSinkProvider = Sink.Provider
export const useNoteSink = () => useContext(Sink)
