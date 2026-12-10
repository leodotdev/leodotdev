import { Link } from "@tanstack/react-router"
import { ROW, ROW_LINK, RowContent } from "@/components/projects/list-row"
import { useOpenWork } from "@/components/projects/open-work"
import {
  SHEET,
  ShowMoreButton,
  useShowMore,
} from "@/components/projects/show-more"
import { recentWork } from "@/lib/recent-work"

/**
 * The hand-written "Recent work" list; only rendered at leo.dev/work. Its
 * rows are the Experience list's rows (`RowContent`), with a work's name
 * where a position goes and who it was for where the company goes.
 */
export function RecentWorkSection() {
  // A work's own page arrives in a wave over the whole page, starting from
  // its row (`useOpenWork`).
  const { open, warm, ready } = useOpenWork()

  // Like the page's other sections: its first rows, then Show more.
  // Two rows to start with, not the other lists' three (Leo, 2026-12-09:
  // "put show more back in recent work and put stories sticker tool behind
  // it"): with three projects listed, the third waits behind Show more.
  const { sectionRef, visible, toggle } = useShowMore(
    recentWork,
    "recent-work",
    2
  )

  return (
    <div id="recent-work" ref={sectionRef} className={SHEET}>
      <div className="px-9 pb-6 md:px-12">
        <div className="font-semibold">Recent work</div>
      </div>

      <div className="flex flex-col [&>*+*]:-mt-[0.5px]">
        {visible.map((work) => {
          const linked = Boolean(work.to ?? work.href)
          const content = (
            <RowContent
              logo={work.logo}
              roundLogo={work.roundLogo}
              smallLogo={work.smallLogo}
              fallback={(work.client ?? work.title).charAt(0)}
              title={work.title}
              detail={work.summary}
              name={
                work.client && (
                  <span className={linked ? ROW_LINK : undefined}>
                    {work.client}
                  </span>
                )
              }
              duration={work.year}
            />
          )
          // A row is the link itself: to the work's own page, or to an
          // outside address. A row with neither is plain.
          if (work.to)
            return (
              <Link
                key={work.title}
                to={work.to}
                preload="intent"
                onPointerEnter={() => warm(work.to!)}
                onPointerDown={ready}
                // The row wears its project's accent (src/styles.css).
                data-accent-of={work.to.split("/").pop()}
                data-wave
                // Its click is the page's wave, above, not a tap wave on
                // the row.
                data-wave-manual
                className={ROW}
                onClick={(e) => open(e, work.to!)}
              >
                {content}
              </Link>
            )
          if (work.href)
            return (
              <a
                key={work.title}
                data-wave
                className={ROW}
                href={work.href}
                target="_blank"
              >
                {content}
              </a>
            )
          return (
            <div key={work.title} data-wave className={ROW}>
              {content}
            </div>
          )
        })}
      </div>

      <ShowMoreButton toggle={toggle} />
    </div>
  )
}
