import { Link } from "@tanstack/react-router"
import { ROW_LINK, RowContent } from "@/components/projects/list-row"
import { useOpenWork } from "@/components/projects/open-work"
import { ShowMoreButton, useShowMore } from "@/components/projects/show-more"
import { worksAfter } from "@/lib/recent-work"
import type { RecentWork } from "@/lib/recent-work"

/**
 * The end of a project: under its last tab's page, where the other tabs
 * lead to the next tab (`NextTab`), the other projects are listed (Leo,
 * 2026-12-02: "instead of next project, show 3 other projects with a show
 * more"; from 2026-12-01 it was the one next project). They are the Recent
 * work list's rows, in its order from the project after this one round to
 * the one before, three to start with, then Show more, as each of the home
 * page's lists has it (`useShowMore`). A row opens its project as it does
 * there, in a wave over the whole page, and wears that project's accent.
 *
 * The block is one sheet for the Show more wave: the page's background,
 * as wide as the window. Its rows are marked `data-wave`, so they take
 * their hover wave inside the docs' no-wave area, as the overview's topic
 * rows do.
 */
export function OtherProjects({
  after,
}: {
  after: NonNullable<RecentWork["to"]>
}) {
  const { open, warm, ready } = useOpenWork()
  const { sectionRef, visible, toggle } = useShowMore(
    worksAfter(after),
    "other-projects"
  )
  if (visible.length === 0) return null
  return (
    // 48px under the list, on top of the page's own 48px: at the end of
    // the page it then rests clear above the back-to-top pill, which also
    // keeps out of a row's way as it passes (`data-clear-pill`).
    <div ref={sectionRef} className="rule-t bleed bg-background pt-6 pb-12">
      <div className="text-xs text-muted-foreground">Other projects</div>
      {/* A row's own padding hangs outside the columns, so its mark and
          words stay on them. */}
      <div className="-mx-6 mt-2 flex flex-col">
        {visible.map((work) => {
          const to = work.to!
          return (
            <Link
              key={to}
              to={to}
              preload="intent"
              onPointerEnter={() => warm(to)}
              onPointerDown={ready}
              // The row wears the accent of the project it leads to.
              data-accent-of={to.split("/").pop()}
              data-wave
              data-wave-manual
              data-clear-pill
              className="group/item block rounded-[20px] bg-background hover:bg-card"
              onClick={(e) => open(e, to)}
            >
              <RowContent
                logo={work.logo}
                roundLogo={work.roundLogo}
                smallLogo={work.smallLogo}
                fallback={(work.client ?? work.title).charAt(0)}
                title={work.title}
                detail={work.summary}
                name={
                  work.client && <span className={ROW_LINK}>{work.client}</span>
                }
                duration={work.year}
              />
            </Link>
          )
        })}
      </div>
      <ShowMoreButton toggle={toggle} />
    </div>
  )
}
