import { Link } from "@tanstack/react-router"
import { Navigation } from "@/components/Navigation"
import { ExperienceClient } from "@/components/projects/experience-client"
import { ROW, RowContent } from "@/components/projects/list-row"
import { ReferencesScroll } from "@/components/projects/references-scroll"
import {
  ShowMoreButton,
  SpringLists,
  useShowMore,
} from "@/components/projects/show-more"
import { cn } from "@/lib/utils"
import { recentWork } from "@/lib/recent-work"
import type { getHomePage } from "@/server/content"

type PageData = Awaited<ReturnType<typeof getHomePage>>

/**
 * The left column beside the Stage: the home page in one narrow column
 * (Leo's sketch, 2026-12-09), the name and Contact, then Recent Work,
 * Experience, and References. A work the Stage can play is picked here and
 * its row stays filled; the others still go to their own pages.
 */
export function Side({
  experiences,
  references,
  staged = [],
  current,
  pick,
  work = true,
}: PageData & {
  /** The works the Stage can play, by their rows' addresses. */
  staged?: Array<string>
  current?: string
  pick?: (to: string) => void
  /** The Recent Work list: not on the home page, which is this column
      alone (`StageHome`, below). */
  work?: boolean
}) {
  // (Two rows to start with, as the Recent work list has it.)
  const { sectionRef, visible, toggle } = useShowMore(
    recentWork,
    "stage-work",
    2
  )
  return (
    <div className="stg-side">
      <Navigation className="px-4 pt-0 md:px-4" />

      {/* One line over Recent Work, as between the sections under it. */}
      <hr className="stg-rule" />

      {work && (
        <>
          <div id="recent-work" ref={sectionRef} className="bg-background">
            <div className="px-4 pb-6 font-semibold">Recent Work</div>
            <div className="flex flex-col gap-1">
              {visible.map((row) => {
                const content = (
                  <RowContent
                    logo={row.logo}
                    roundLogo={row.roundLogo}
                    smallLogo={row.smallLogo}
                    fallback={(row.client ?? row.title).charAt(0)}
                    // The project on the Stage has its title in bold (Leo,
                    // 2026-12-09: "make bold title active project").
                    title={
                      row.to === current ? (
                        <span className="font-semibold">{row.title}</span>
                      ) : (
                        row.title
                      )
                    }
                    // No caption here: the company is the line under the title,
                    // and the year alone is at the right (Leo, 2026-12-09:
                    // "remove the captions here, put/move the company names").
                    detail={row.client}
                    duration={row.year}
                  />
                )
                const accent = row.to?.split("/").pop()
                if (row.to && staged.includes(row.to))
                  return (
                    <button
                      key={row.title}
                      type="button"
                      aria-pressed={row.to === current}
                      // The picked row goes nowhere, so it takes no hover wave
                      // (Leo, 2026-12-11).
                      data-wave-hover={row.to === current ? "off" : undefined}
                      data-accent-of={accent}
                      className={cn(
                        ROW,
                        "w-full text-start",
                        row.to === current && "bg-card"
                      )}
                      onClick={() => pick?.(row.to!)}
                    >
                      {content}
                    </button>
                  )
                if (row.to)
                  return (
                    <Link
                      key={row.title}
                      to={row.to}
                      data-accent-of={accent}
                      className={ROW}
                    >
                      {content}
                    </Link>
                  )
                return (
                  <div key={row.title} className={ROW}>
                    {content}
                  </div>
                )
              })}
            </div>
            <ShowMoreButton toggle={toggle} />
          </div>

          <hr className="stg-rule" />
        </>
      )}
      <ExperienceClient experiences={experiences} short />
      <hr className="stg-rule" />
      <ReferencesScroll references={references} first={1} />
    </div>
  )
}

/**
 * The home page: this column alone, in the Stage page's grid, where the
 * column is on /work (Leo, 2026-12-09: "update / with the same styling as
 * the new left 4 cols"), so the lists stand in one place on both pages.
 * No Recent Work list, which only /work has.
 */
export function StageHome({ experiences, references }: PageData) {
  return (
    <div className="stg stg-home">
      <SpringLists value>
        <Side experiences={experiences} references={references} work={false} />
      </SpringLists>
    </div>
  )
}
