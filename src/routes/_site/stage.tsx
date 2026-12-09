import { SpringLists } from "@/components/projects/show-more"
import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { ANTHROPIC } from "@/components/stage/anthropic"
import { CLAUDE } from "@/components/stage/claude"
import { Side } from "@/components/stage/side"
import { Stage } from "@/components/stage/stage"
import { getHomePage } from "@/server/content"

// leo.dev/stage: a rough first pass at another layout for the whole site
// (Leo, 2026-12-09, from a sketch): the home page's lists in a column at
// the left, and at the right the Stage, which plays the picked work as a
// timeline of segments with its writing underneath. Unlisted; nothing
// links here, and the site's other pages are as they were.

// (Newest first, as the Recent Work list has them.)
const PROJECTS = [ANTHROPIC, CLAUDE]

export const Route = createFileRoute("/_site/stage")({
  loader: () => getHomePage(),
  head: () => ({
    meta: [{ title: "Leo Succar" }, { name: "robots", content: "noindex" }],
  }),
  component: Page,
})

function Page() {
  const { experiences, references } = Route.useLoaderData()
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
