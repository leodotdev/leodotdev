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
    <div className="rule-t pt-6">
      <div className="text-xs text-muted-foreground">Next project</div>
      {/* The row's own padding hangs outside the columns, so its mark and
          words stay on them. */}
      <Link
        to={to}
        preload="intent"
        onPointerEnter={() => warm(to)}
        onPointerDown={ready}
        data-wave
        data-wave-manual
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
