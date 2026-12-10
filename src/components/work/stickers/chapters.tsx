import { useRef } from "react"
import { useLandOnChapter } from "@/components/work/land"
import { TabIntro } from "@/components/work/tab-intro"
import { Link } from "@tanstack/react-router"
import { AuditStrip } from "@/components/work/stickers/audit"
import { DESIGN } from "@/components/work/stickers/docs"
import {
  afterOf,
  Before,
  BulkDoc,
  CatalogDoc,
  DetailsDoc,
  PreviewDoc,
  RoundsDoc,
  UploadDoc,
} from "@/components/work/stickers/figures"
import { NextTab } from "@/components/work/claude/next-tab"
import { OtherProjects } from "@/components/work/next-project"

const LIVE: Record<string, () => React.ReactNode> = {
  catalog: CatalogDoc,
  preview: PreviewDoc,
  details: DetailsDoc,
  bulk: BulkDoc,
  upload: UploadDoc,
  explorations: () => <RoundsDoc />,
}

/**
 * /work/stickers' overview, like the other projects': where they have their
 * strip of clips it has the team's research, the presentation's own slides
 * in one strip, then what the team said of the result, then the other tabs,
 * a row each, linked.
 */
export function Overview() {
  return (
    <>
      <TabIntro tab="stickers/overview" />
      <AuditStrip />
      {/* The engineer's reference, which the home page also carries. */}
      <section className="grid gap-x-6 gap-y-4 pb-12 lg:grid-cols-12">
        <h3 className="font-medium lg:col-span-3">Outcome</h3>
        <figure className="flex min-w-0 flex-col gap-3 lg:col-span-9">
          <blockquote className="max-w-cols-9 text-pretty">
            “Leo volunteered to design for the Sticker Admin Tool for the Story
            Creation Team, which is one of our most important tools, to be used
            to deploy/manage sticker assets in sticker tray for public users.
            Historically, it has been a huge pain point as the old tool is
            lacking a lot of functionalities and very inefficient to use. Leo
            dedicated himself to this project with full passion and went full
            speed. After several iterations, the design was perfected and
            received very positive feedback from people across the whole Story
            Creation Team, which also made it to the ‘Story of the Week.’”
          </blockquote>
          <figcaption className="text-xs text-muted-foreground">
            James Yu, Senior Software Engineer, Meta
          </figcaption>
        </figure>
      </section>
      <section className="rule-t grid gap-x-6 gap-y-4 pt-12 pb-12 lg:grid-cols-12">
        <h3 className="font-medium lg:col-span-3">Design</h3>
        <ul className="-my-3 min-w-0 lg:col-span-9">
          {DESIGN.map((doc) => (
            <li
              key={doc.slug}
              className="border-b last:border-b-0 hover:border-transparent has-[+li:hover]:border-transparent has-[+li>[data-waving]]:border-transparent has-[>[data-waving]]:border-transparent"
            >
              <Link
                to="/work/stickers/$doc"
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
        to="/work/stickers/$doc"
        params={{ doc: DESIGN[0].slug }}
        name={DESIGN[0].title}
      />
    </>
  )
}

const CHAPTER =
  "rule-t scroll-mt-[calc(var(--docs-bar)-1px)] pt-12 pb-12" as const

/**
 * A tab: one part of the tool. Its headline and paragraph, then two
 * chapters, Before (the old tool's screens and the team's findings) and
 * After (the working tool), which the bar marks and goes to; the explorations'
 * tab has only its frames. Each tab ends by leading to the next, and the
 * last to the other projects.
 */
export function Tab({ slug }: { slug: string }) {
  // A chapter gone to by its address lands on the bar's line, on a phone
  // too, where the page goes on settling after the browser has scrolled.
  const page = useRef<HTMLDivElement>(null)
  useLandOnChapter(page, slug)
  const Live = LIVE[slug]
  const after = afterOf(slug)
  const next = DESIGN.at(DESIGN.findIndex((doc) => doc.slug === slug) + 1)
  const last = slug === DESIGN.at(-1)?.slug
  return (
    <div ref={page} className="min-w-0">
      <TabIntro tab={`stickers/${slug}`} />
      {after ? (
        <>
          {/* (An `<article>`: it is what the chapter bar looks for. As
              `<section>`s, the bar never measured them, and since
              2026-12-02 stayed hidden for it.) */}
          <article id="before" data-chapter className={CHAPTER}>
            <div className="flex flex-col gap-1 pb-6">
              <h2 className="font-semibold">Before</h2>
              <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
                The old tool, and what the team’s research found in it.
              </p>
            </div>
            <Before slug={slug} />
          </article>
          <article id="after" data-chapter className={CHAPTER}>
            <div className="flex flex-col gap-1 pb-6">
              <h2 className="font-semibold">After</h2>
              <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
                {after}
              </p>
            </div>
            <Live />
          </article>
        </>
      ) : (
        <div className="pb-12">
          <Live />
        </div>
      )}
      {next && !last ? (
        <NextTab
          to="/work/stickers/$doc"
          params={{ doc: next.slug }}
          name={next.title}
        />
      ) : (
        // The last tab: it ends by leading to the other projects.
        <OtherProjects after="/work/stickers" />
      )}
    </div>
  )
}
