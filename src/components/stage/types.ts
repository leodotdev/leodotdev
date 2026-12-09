import type { Clip } from "@/components/work/claude/media"

/** One thing a segment can show in the Stage, picked at its top left. */
export type StagePart = {
  /** The docs' part (`LIVE` in thread/demo.tsx), unless it is a clip. */
  slug: string
  name: string
  clip?: Clip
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
  segments: Array<StageSegment>
}
