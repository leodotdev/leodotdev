/** One thing a segment can show in the Stage, picked at its top left. */
export type StagePart = {
  /** The docs' part (`LIVE` in thread/demo.tsx), unless it has a `view`. */
  slug: string
  name: string
  /** Not a figure of the system: no theme dots over it. */
  plain?: boolean
  /** Something built for the Stage alone (a bento of several parts). */
  view?: React.ComponentType
  /** How long it shows as the presentation plays, in ms. */
  time?: number
}

/** One segment of a project's timeline. */
export type StageSegment = {
  slug: string
  title: string
  /** The line under the Stage; the part's name where there is none. */
  caption?: string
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
  segments: Array<StageSegment>
}
