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
   * Its figures' annotations and highlights show in the Stage (Leo,
   * 2026-12-09, of the Sticker Tool: "keep annotations and highlights
   * within the stage for this one"): the demo cursor stops to tell its
   * notes, as cards laid over the figure, inside the Stage's box, and the
   * spotlight shades the rest. Without it the cursors play quiet.
   */
  notes?: boolean
  segments: Array<StageSegment>
}
