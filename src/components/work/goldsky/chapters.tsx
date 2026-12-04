import { Link } from "@tanstack/react-router"
import { NextTab } from "@/components/work/claude/next-tab"
import { OtherProjects } from "@/components/work/next-project"
import { TABS } from "@/components/work/goldsky/docs"
import { ViewFigure } from "@/components/work/goldsky/figures"
import { ResearchStrip } from "@/components/work/goldsky/research"
import { TabIntro } from "@/components/work/tab-intro"

/**
 * /work/goldsky's overview: Leo's research in a strip that scrolls
 * sideways, as the other projects' overviews open with theirs (Leo,
 * 2026-12-04: "goldsky overview doesnt need the big preview"; it opened
 * with a demo of the whole explorer, as /work/internal's does), then a row
 * to each tab, linked.
 */
export function Overview() {
  return (
    <>
      <TabIntro tab="goldsky/overview" />
      <ResearchStrip />
      <section className="grid gap-x-6 gap-y-4 pb-12 lg:grid-cols-12">
        <h3 className="font-medium lg:col-span-3">Views</h3>
        <ul className="-my-3 min-w-0 lg:col-span-9">
          {TABS.map((doc) => (
            <li
              key={doc.slug}
              className="border-b last:border-b-0 hover:border-transparent has-[+li:hover]:border-transparent has-[+li>[data-waving]]:border-transparent has-[>[data-waving]]:border-transparent"
            >
              <Link
                to="/work/goldsky/$doc"
                params={{ doc: doc.slug }}
                data-wave
                className="group/item -mx-4 grid gap-x-6 gap-y-1 rounded-2xl bg-background px-4 py-3 hover:bg-card lg:grid-cols-9 lg:items-baseline"
              >
                <span className="py-0.5 leading-5 group-hover/item:text-tint group-hover/item:underline lg:col-span-3">
                  {doc.title}
                </span>
                <span className="text-xs text-pretty text-muted-foreground lg:col-span-6">
                  {doc.summary}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <NextTab
        to="/work/goldsky/$doc"
        params={{ doc: TABS[0].slug }}
        name={TABS[0].title}
      />
    </>
  )
}

/**
 * A tab: its headline and paragraph, then its view as a working copy, then
 * the next tab, or after the last the other projects.
 */
export function Tab({ slug }: { slug: string }) {
  const at = TABS.findIndex((tab) => tab.slug === slug)
  const next = TABS.at(at + 1)
  return (
    <div className="min-w-0">
      <TabIntro tab={`goldsky/${slug}`} />
      <div className="pb-12">
        <ViewFigure slug={slug} />
      </div>
      {next ? (
        <NextTab
          to="/work/goldsky/$doc"
          params={{ doc: next.slug }}
          name={next.title}
        />
      ) : (
        <OtherProjects after="/work/goldsky" />
      )}
    </div>
  )
}
