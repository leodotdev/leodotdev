import { useState } from "react"
import { SpringLists } from "@/components/projects/show-more"
import { ANTHROPIC } from "@/components/stage/anthropic"
import { CLAUDE } from "@/components/stage/claude"
import { Side } from "@/components/stage/side"
import { Stage } from "@/components/stage/stage"
import { STICKERS } from "@/components/stage/stickers"
import type { getHomePage } from "@/server/content"

type PageData = Awaited<ReturnType<typeof getHomePage>>

// The Stage page (Leo, 2026-12-09, from a sketch): the home page's lists
// in a column at the left, and at the right the Stage, which plays the
// picked work as a timeline of segments with its writing underneath. It is
// leo.dev/work since that evening ("make /stage the new /work entirely"),
// and /stage, where it was built, still shows it.

// (In the Recent Work list's order.)
const PROJECTS = [ANTHROPIC, CLAUDE, STICKERS]

export function StagePage({ experiences, references }: PageData) {
  // The most recent work the Stage can play is picked to start with.
  const [current, setCurrent] = useState(PROJECTS[0].to)
  const project = PROJECTS.find((p) => p.to === current) ?? PROJECTS[0]
  return (
    <div className="stg">
      <SpringLists value>
        <Side
          experiences={experiences}
          references={references}
          staged={PROJECTS.map((p) => p.to)}
          current={current}
          pick={setCurrent}
        />
      </SpringLists>
      <main className="stg-main">
        <h1 className="sr-only">Leo Succar</h1>
        <Stage key={project.to} project={project} />
      </main>
    </div>
  )
}
