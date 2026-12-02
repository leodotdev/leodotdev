import { Link } from "@tanstack/react-router"
import { ROW_LINK, RowContent } from "@/components/projects/list-row"
import { useOpenWork } from "@/components/projects/open-work"
import { workAfter } from "@/lib/recent-work"
import type { RecentWork } from "@/lib/recent-work"

/**
 * The end of a project: under its last tab's page, where the other tabs
 * lead to the next tab (`NextTab`), the next project is suggested (Leo,
 * 2026-12-01: "at the end of a whole project, so like bottom of last tab,
 * suggest the next project"). It is that project's Recent work row, and
 * opens it as the row does, in a wave over the whole page. The projects go
 * round in the list's order (`workAfter`), the last leading to the first.
 *
 * The row is marked `data-wave`, so it takes its hover wave inside the
 * docs' no-wave area, as the overview's topic rows do.
 */
export function NextProject({
  after,
}: {
  after: NonNullable<RecentWork["to"]>
}) {
  const { open, warm, ready } = useOpenWork()
  const next = workAfter(after)
  const to = next?.to
  if (!next || !to) return null
  return (
    // 48px under the row, on top of the page's own 48px: at the end of the
    // page the row then rests clear above the back-to-top pill (Leo,
    // 2026-12-01: "colliding"), which also keeps out of the row's way as
    // it passes (`data-clear-pill`).
    <div className="rule-t pt-6 pb-12">
      <div className="text-xs text-muted-foreground">Next project</div>
      {/* The row's own padding hangs outside the columns, so its mark and
          words stay on them. */}
      <Link
        to={to}
        preload="intent"
        onPointerEnter={() => warm(to)}
        onPointerDown={ready}
        // The row wears the accent of the project it leads to.
        data-accent-of={to.split("/").pop()}
        data-wave
        data-wave-manual
        data-clear-pill
        className="group/item -mx-6 mt-2 block rounded-[20px] bg-background hover:bg-card"
        onClick={(e) => open(e, to)}
      >
        <RowContent
          logo={next.logo}
          roundLogo={next.roundLogo}
          fallback={(next.client ?? next.title).charAt(0)}
          title={next.title}
          detail={next.summary}
          name={next.client && <span className={ROW_LINK}>{next.client}</span>}
          duration={next.year}
        />
      </Link>
    </div>
  )
}
