import { Link } from "@tanstack/react-router"
import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { NextTab } from "@/components/work/claude/next-tab"
import { TABS } from "@/components/work/internal/docs"
import {
  Explorations,
  OverviewDemo,
  SystemFigure,
  ViewFigure,
} from "@/components/work/internal/figures"
import { useIntTheme, useIntThemePick } from "@/components/work/internal/theme"
import { useLandOnChapter } from "@/components/work/land"
import { OtherProjects } from "@/components/work/next-project"
import { TabIntro } from "@/components/work/tab-intro"

/**
 * /work/internal's overview: one demo where the other projects have their
 * strip (Leo, 2026-12-03: "for the overview, no hscroll, but yes to
 * device, browserchrome, and preview. lets have a whole demo right here";
 * for an hour it was a strip of the file's frames): the working app in a
 * browser on the file's MacBook, toured by a demo cursor with a note on
 * each thing he decided, and a button to the right of the description that
 * switches the app's theme ("maybe with button to the right of the
 * overview description to quick switch the theme in the preview"). Then
 * the tabs, a row to each of their chapters, linked.
 */
export function Overview() {
  const theme = useIntTheme()
  const pick = useIntThemePick()
  const other = theme === "dark" ? "light" : "dark"
  return (
    <>
      <TabIntro
        tab="internal/overview"
        aside={
          <Button variant="pill" className="gap-2" onClick={() => pick(other)}>
            <span
              aria-hidden
              className="h-3 w-3 rounded-full outline outline-1 outline-[color:var(--color-border)] [corner-shape:round]"
              style={{ background: other === "dark" ? "#111113" : "#fff" }}
            />
            {other === "dark" ? "Dark theme" : "Light theme"}
          </Button>
        }
      />
      <div className="pb-12">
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
                  to="/work/internal/$doc"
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
        to="/work/internal/$doc"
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
 * each its name and the overview's line over its figure (the chapter bar
 * marks the one being read); Explorations has only its frames. Each tab
 * ends by leading to the next, and the last to the other projects.
 */
export function Tab({ slug }: { slug: string }) {
  // A chapter gone to by its address lands on the bar's line.
  const page = useRef<HTMLDivElement>(null)
  useLandOnChapter(page, slug)
  const at = TABS.findIndex((tab) => tab.slug === slug)
  const tab = TABS[at]
  const next = TABS.at(at + 1)
  return (
    <div ref={page} className="min-w-0">
      <TabIntro tab={`internal/${slug}`} />
      {tab.chapters ? (
        tab.chapters.map((doc) => (
          <article
            key={doc.slug}
            id={doc.slug}
            data-chapter
            className={CHAPTER}
          >
            <div className="flex flex-col gap-1 pb-6">
              <h2 className="font-semibold">{doc.title}</h2>
              <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
                {doc.summary}
              </p>
            </div>
            {slug === "views" ? (
              <ViewFigure slug={doc.slug} />
            ) : (
              <SystemFigure slug={doc.slug} />
            )}
          </article>
        ))
      ) : (
        <div className="pb-12">
          <Explorations />
        </div>
      )}
      {next && at < TABS.length - 1 ? (
        <NextTab
          to="/work/internal/$doc"
          params={{ doc: next.slug }}
          name={next.title}
        />
      ) : (
        <OtherProjects after="/work/internal" />
      )}
    </div>
  )
}
