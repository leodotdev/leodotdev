import { Link } from "@tanstack/react-router"
import { useRef } from "react"
import { NextTab } from "@/components/work/claude/next-tab"
import { useLandOnChapter } from "@/components/work/land"
import { OtherProjects } from "@/components/work/next-project"
import { TABS } from "@/components/work/goldsky/docs"
import {
  OverviewDemo,
  Research,
  ViewFigure,
} from "@/components/work/goldsky/figures"
import { TabIntro } from "@/components/work/tab-intro"

/**
 * /work/goldsky's overview: one demo of the whole search where the
 * other projects have their strip, as /work/internal's is, then the tabs,
 * a row to each of their chapters, linked.
 */
export function Overview() {
  return (
    <>
      <TabIntro tab="goldsky/overview" />
      {/* (96px between the demo and the list of contents, as on every
          project's overview.) */}
      <div className="pb-24">
        <OverviewDemo />
      </div>
      {TABS.map((tab, t) => (
        <section
          key={tab.slug}
          className={
            t
              ? "rule-t grid gap-x-6 gap-y-4 pt-12 pb-12 lg:grid-cols-12"
              : "grid gap-x-6 gap-y-4 pb-12 lg:grid-cols-12"
          }
        >
          <h3 className="font-medium lg:col-span-3">{tab.title}</h3>
          <ul className="-my-3 min-w-0 lg:col-span-9">
            {(tab.chapters ?? [tab]).map((doc) => (
              <li
                key={doc.slug}
                className="border-b last:border-b-0 hover:border-transparent has-[+li:hover]:border-transparent has-[+li>[data-waving]]:border-transparent has-[>[data-waving]]:border-transparent"
              >
                <Link
                  to="/work/goldsky/$doc"
                  params={{ doc: tab.slug }}
                  hash={tab.chapters ? doc.slug : undefined}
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
      ))}
      <NextTab
        to="/work/goldsky/$doc"
        params={{ doc: TABS[0].slug }}
        name={TABS[0].title}
      />
    </>
  )
}

const CHAPTER =
  "rule-t scroll-mt-[calc(var(--docs-bar)-1px)] pt-12 pb-12" as const

/**
 * A tab: its headline and paragraph, then its chapters, one under another,
 * each its name and the overview's line over its figure (Research has only
 * its board). The last tab ends with the other projects.
 */
export function Tab({ slug }: { slug: string }) {
  const page = useRef<HTMLDivElement>(null)
  useLandOnChapter(page, slug)
  const at = TABS.findIndex((tab) => tab.slug === slug)
  const tab = TABS[at]
  const next = TABS.at(at + 1)
  return (
    <div ref={page} className="min-w-0">
      <TabIntro tab={`goldsky/${slug}`} />
      {tab.chapters?.map((doc) => (
        <article key={doc.slug} id={doc.slug} data-chapter className={CHAPTER}>
          <div className="flex flex-col gap-1 pb-6">
            <h2 className="font-semibold">{doc.title}</h2>
            <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
              {doc.summary}
            </p>
          </div>
          <ViewFigure slug={doc.slug} />
        </article>
      ))}
      {!tab.chapters && (
        <div className="pb-12">
          <Research />
        </div>
      )}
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
