import type React from "react"
/** One thing a segment can show in the Stage, picked at its top left. */
export type StagePart = {
  /** The docs' part (`LIVE` in thread/demo.tsx), unless it has a `view`. */
  slug: string
  name: string
  /** Not a figure of the system: no theme dots over it. */
  plain?: boolean
  /** Something built for the Stage alone (a bento of several parts). */
  view?: React.ComponentType
  /**
   * The things its one figure shows in turn, by name, in order: named at
   * the Stage's top left where a segment's parts would be, each a `stop`
   * of the figure's demo cursor, which a press on the name sends there.
   */
  stops?: Array<string>
  /**
   * It has notes: they are kept in the Stage's gutters, each with an arrow
   * to what it is about (`Annotated` in notes.tsx), and the part is laid
   * out between them from its first frame.
   */
  noted?: boolean
  /** How long it shows as the presentation plays, in ms. */
  time?: number
}

/** One segment of a project's timeline. */
export type StageSegment = {
  slug: string
  title: string
  /** The line under the Stage; the part's name where there is none. */
  caption?: React.ReactNode
  /** The paragraphs under the Stage. */
  text: Array<string>
  parts: Array<StagePart>
}

export type StageProject = {
  /** Its row in the Recent work list, by the row's address. */
  to: string
  accent: string
  /** The class that scopes its system's tokens; Claude.com's by default. */
  scope?: string
  /** Its system's themes, for the dots; Claude.com's by default. */
  themes?: ReadonlyArray<{ id: string; name: string }>
  /** Its dark theme, worn while the site is dark and nothing is picked. */
  night?: string
  /**
   * The project's facts (role, team, client, year), as its docs page's
   * introduction has them: shown with the overview, over its first
   * paragraph, a label at the left and its values at the right.
   */
  facts?: Array<[label: string, values: Array<React.ReactNode>]>
  /**
   * It keeps its annotations (the Sticker Tool). Since 2026-12-10 that
   * only names the project: the notes are a part's own (`noted` on a
   * `StagePart`), still, in the Stage's gutters, and every demo cursor on
   * the Stage plays quiet.
   */
  notes?: boolean
  segments: Array<StageSegment>
}
