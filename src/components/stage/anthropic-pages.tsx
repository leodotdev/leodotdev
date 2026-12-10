import { useState } from "react"
import {
  FORM_DEMO,
  STATS_DEMO,
} from "@/components/work/anthropic/pages/organisms-article"
import {
  FlyoutForm,
  FormDropdown,
  FormLink,
} from "@/components/work/anthropic/pages/organisms-article/form"
import {
  StatItem,
  Stats,
} from "@/components/work/anthropic/pages/organisms-article/stats"
import {
  AccordionCard,
  RESIZE_DEMO,
} from "@/components/work/anthropic/pages/organisms-content/accordion"
import {
  AssetItem,
  CARDS_DEMO,
  CaseStudyCard,
  GRID,
  TableGridItem,
  ToutCard,
} from "@/components/work/anthropic/pages/organisms-content/cards"
import {
  FLYOUT_DEMO,
  FlyOut,
} from "@/components/work/anthropic/pages/organisms-content/flyout"
import {
  INDEX_DEMO,
  ListItems,
  NewsItem,
  NewsThumb,
  RELATED_DEMO,
  RelatedList,
} from "@/components/work/anthropic/pages/organisms-content/lists"
import {
  SkelHeading,
  SkelText,
} from "@/components/work/anthropic/pages/organisms-content/shared"
import {
  CARD_DEMO,
  METHODS,
  TABLE_DEMO,
  Table,
  TableCard,
} from "@/components/work/anthropic/pages/organisms-content/table"
import {
  LatestUpdates,
  UPDATES_DEMO,
} from "@/components/work/anthropic/pages/organisms-content/updates"
import { ArticleText } from "@/components/work/anthropic/pages/organisms-media/article"
import {
  MEDIA_DEMO,
  MediaCarousel,
  VideoPlaylist,
} from "@/components/work/anthropic/pages/organisms-media/media"
import {
  CAROUSEL_DEMO,
  QuoteCarousel,
} from "@/components/work/anthropic/pages/organisms-media/quotes"
import { SkeletonSiteNav } from "@/components/work/anthropic/pages/organisms-site/skeleton"
import { Button } from "@/components/work/anthropic/specimens"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Bar, Lines } from "@/components/work/claude/skeleton"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// Three of Anthropic.com's segments on the Stage, each one page in one
// figure, as A Post's Pieces is (./anthropic-post.tsx; Leo, 2026-12-09:
// "whenever possible, put everything in 1 preview with accurate skeletons
// and demo cursor navigating or scrolling to everything listed and
// demoing"): Cards & Lists, an index's page; Table, Form & Accordion, a
// research page; and Quotes & Media, an article. Each is a skeleton of its
// page in a browser's window as tall as the Stage's view, scrolling inside
// it, with only the components real. Until then each segment was the
// docs' own figures, stacked one under another.
//
// The Stage names a page's things at its top left (`stops` on the part),
// and the demo cursor goes through them in turn, scrolling the window to
// each. Each thing's steps are the docs' own, without the grips. What opens
// from the side (the fly-out, the form's panel) opens over the window, not
// in the page, so nothing changes the figure's height.

const noGrip = (step: DemoStep) => !step.on.includes("cds-resize-grip")

/** A stop on the way: the thing brought into the window, and a rest. */
const see = (on: string, stop?: string): DemoStep => ({
  on,
  idle: true,
  at: [0.5, 0.3],
  rest: 300,
  spot: on,
  stop,
})

/**
 * The docs' steps for a thing, without the grips (the window keeps its
 * width here), opening with the thing brought into the window. Every step
 * names what it is about (`spot`): a step's element scrolled out of the
 * window is only looked for, and scrolled back to, where it does. (The
 * Stage draws no spotlight.)
 */
const stretch = (
  stop: string | undefined,
  whole: string,
  steps: Array<DemoStep>
): Array<DemoStep> => [
  see(whole, stop),
  ...steps
    .filter(noGrip)
    .map((step) => ({ ...step, spot: step.spot ?? whole })),
]

const starts = (steps: Array<DemoStep>, on: string) =>
  steps.filter((step) => step.on.startsWith(on))

/** The short skeleton between two real things: a heading and two lines. */
function Between({ last = "64%" }: { last?: string }) {
  return (
    <div className="stg-ap-between" aria-hidden>
      <Bar w="min(280px, 56%)" h={20} />
      <Lines count={2} last={last} />
    </div>
  )
}

/** A page's opening: a headline over a line. */
function Opening() {
  return (
    <div className="stg-ap-opening" aria-hidden>
      <Bar w="min(520px, 80%)" h={40} r={8} />
      <Bar w="min(320px, 56%)" />
    </div>
  )
}

/**
 * The browser's window with a page in it: the skeleton header, then the
 * page, scrolling inside the window, and over the window whatever opens
 * from its side.
 */
function Window({
  name,
  steps,
  over,
  children,
}: {
  name: string
  steps: Array<DemoStep>
  over?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Specimen figure>
      <DemoCursor steps={steps}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          sizes={[["Desktop"], ["Tablet", 1023], ["Mobile", 639]]}
          className="stg-ap"
        >
          <div className={`stg-ap-stage ${name}`}>
            <div className="stg-ap-scroll">
              <SkeletonSiteNav />
              {children}
            </div>
            {over}
          </div>
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}

// ── Cards & Lists ────────────────────────────────────────────────────────

// An index's page: the figures that make its point, the case studies, the
// grid of posts, two downloads, and a tout; then the news items, the
// thumbnails, and the list items; the related list beside a stretch of
// text; and the latest updates.

export const CARDS_STOPS = [
  "Stats",
  "Cards",
  "Lists",
  "Related List",
  "Latest Updates",
]

const index = INDEX_DEMO.filter(noGrip)

const CARDS_STEPS: Array<DemoStep> = [
  ...stretch("Stats", ".ads-stats", STATS_DEMO),
  ...stretch("Cards", ".ads-cases", starts(CARDS_DEMO, ".ads-case")),
  ...stretch(undefined, ".ads-post-grid", starts(CARDS_DEMO, ".ads-grid")),
  ...stretch(undefined, ".stg-ap-assets", starts(CARDS_DEMO, ".ads-asset")),
  ...stretch(undefined, ".ads-tout", [
    { on: ".ads-tout .ads-oc-text-link", rest: 800 },
  ]),
  ...stretch("Lists", ".ads-news", starts(index, ".ads-news")),
  ...stretch(undefined, ".ads-thumbs", starts(index, ".ads-thumb")),
  ...stretch(
    undefined,
    ".ads-list-items",
    starts(index, ".ads-list-item").filter((step) => !step.idle)
  ),
  ...stretch("Related List", ".ads-related", RELATED_DEMO.slice(0, 2)),
  ...stretch(
    "Latest Updates",
    ".ads-updates",
    // (The docs' module scrolls in a window of its own; here it is the
    // page that does.)
    UPDATES_DEMO.filter((step) => step.scroll === undefined)
  ),
]

export function CardsListsPage() {
  return (
    <Window name="stg-ap-index" steps={CARDS_STEPS}>
      <Opening />
      <div className="ads-lr-page stg-ap-block">
        <div className="ads-lr-column">
          <Stats />
          <Lines count={2} last="58%" />
          <div className="ads-stats-single">
            <StatItem type="single" />
          </div>
        </div>
      </div>
      <div className="stg-ap-side">
        <div className="ads-oc-c stg-ap-run">
          <div className="stg-ap-group">
            <SkelHeading center />
            <div className="ads-cases">
              <CaseStudyCard />
              <CaseStudyCard />
              <CaseStudyCard />
            </div>
          </div>
          <div className="stg-ap-group">
            <SkelHeading />
            <div className="ads-post-grid">
              {GRID.map(([tag, date, title, image], i) => (
                <TableGridItem
                  key={i}
                  tag={tag}
                  date={date}
                  title={title}
                  image={image}
                />
              ))}
            </div>
          </div>
          <div className="stg-ap-group">
            <SkelHeading />
            <div className="stg-ap-assets flex flex-wrap items-start justify-center gap-6">
              <AssetItem />
              <AssetItem image={false} />
            </div>
          </div>
          <div className="stg-ap-group items-center">
            <SkelText count={2} />
            <ToutCard />
          </div>
        </div>
      </div>
      <div className="stg-ap-side">
        <div className="ads-oc-c stg-ap-run">
          <Between />
          <NewsItem />
          <NewsItem flip />
          <div className="stg-ap-group">
            <SkelHeading />
            <div className="ads-oc-c ads-thumbs">
              <NewsThumb />
              <NewsThumb style="smaller" />
              <NewsThumb style="right" />
              <NewsThumb style="text" />
            </div>
          </div>
          <div className="stg-ap-group items-center">
            <SkelHeading />
            <ListItems />
          </div>
        </div>
      </div>
      <div className="stg-ap-side">
        <div className="ads-oc-c">
          <div className="ads-rel-article">
            <SkelHeading line={false} />
            <SkelText count={3} />
            <RelatedList />
            <SkelText count={3} />
            <SkelText count={2} />
          </div>
        </div>
      </div>
      <div className="stg-ap-side stg-ap-last">
        <Between last="48%" />
        <div className="mx-auto w-[600px] max-w-full">
          <LatestUpdates />
        </div>
      </div>
    </Window>
  )
}

// ── Table, Form & Accordion ──────────────────────────────────────────────

// A research page: its index of posts as the table, then, down the page, a
// small table in a card, the form three ways (under its button, behind a
// link, and in a panel from the left of the window), the accordion of an
// article's topics, and the case studies whose buttons open the fly-out
// from the window's right.

export const TABLE_STOPS = [
  "Table",
  "Table Card",
  "Form",
  "Accordion",
  "Fly-out",
]

// The docs' rounds here are long ones, each made for a figure of its own;
// together on one page they are cut to what shows each thing once. The
// table: a filter on and off, the grid and back, and a row closed and
// another opened (without the sort there and back, and what the docs do
// again once the table is narrowed).
const TABLE_ONCE = TABLE_DEMO.slice(
  0,
  TABLE_DEMO.findIndex((step) => !noGrip(step))
).filter(
  (step) =>
    !(step.on.startsWith(".ads-filters-right") && step.nth === 0) &&
    step.text !== "Alphabetical" &&
    step.text !== "Most recent"
)
// The form: a name, a choice from the list, and the panel (without the
// other fields, the radios and boxes, and sending it).
const FORM_ONCE = FORM_DEMO.filter(
  (step) =>
    step.scroll === undefined &&
    !step.on.includes(".ads-choice") &&
    !step.on.includes("[type='submit']") &&
    !(step.on.includes(".ads-input:not(.ads-select)") && step.nth)
)

// What a visitor's press on another stop can leave behind, part way
// through a thing's steps: a panel over the window, a menu open, a filter
// on. A round begins by putting each back, where there is one.
const TIDY: Array<DemoStep> = [
  { on: ".ads-flyout[data-open] .ads-flyout-close", click: true },
  { on: ".ads-form-flyout-head .ads-btn", click: true },
  { on: ".ads-filter-menu-button[aria-expanded='true']", click: true },
  { on: ".ads-chip", click: true },
]
const [toTable, ...table] = stretch("Table", ".ads-filters", TABLE_ONCE)

const TABLE_STEPS: Array<DemoStep> = [
  toTable,
  ...TIDY,
  ...table,
  ...stretch("Table Card", ".ads-table-card", CARD_DEMO),
  ...stretch("Form", ".ads-form-dropdown", FORM_ONCE),
  ...stretch("Accordion", ".ads-accordion-card", RESIZE_DEMO),
  ...stretch("Fly-out", ".ads-cases", FLYOUT_DEMO),
]

export function TablePage() {
  const [form, setForm] = useState(false)
  const [study, setStudy] = useState(false)
  return (
    <Window
      name="stg-ap-research"
      steps={TABLE_STEPS}
      over={
        <>
          <FlyoutForm open={form} onClose={() => setForm(false)} />
          <FlyOut open={study} onClose={() => setStudy(false)} />
        </>
      }
    >
      <Opening />
      <div className="stg-ap-side">
        <div className="ads-oc-c">
          <Table />
        </div>
      </div>
      <div className="stg-ap-side">
        <div className="ads-oc-c stg-ap-group items-center">
          <Between />
          <TableCard head={["Method", "Pros", "Cons"]} rows={METHODS} />
        </div>
      </div>
      <div className="ads-lr-page stg-ap-block">
        <div className="ads-lr-column">
          <Lines count={2} last="72%" />
          <FormDropdown />
          <Lines count={2} last="58%" />
          <div className="ads-form-link">
            <FormLink />
          </div>
          <Lines count={2} last="66%" />
          <div>
            <Button
              variant="secondary"
              size="large"
              className="ads-form-open"
              onClick={() => setForm(true)}
            >
              Subscribe
            </Button>
          </div>
        </div>
      </div>
      <div className="stg-ap-side">
        <div className="ads-oc-c ads-accordion-page mx-auto">
          <SkelHeading line={false} />
          <SkelText count={2} />
          <AccordionCard hover="row" />
        </div>
      </div>
      <div className="stg-ap-side stg-ap-last">
        <div className="ads-oc-c stg-ap-group">
          <SkelHeading center />
          <div className="ads-cases">
            {[0, 1, 2].map((i) => (
              <CaseStudyCard key={i} onRead={() => setStudy(true)} />
            ))}
          </div>
        </div>
      </div>
    </Window>
  )
}

// ── Quotes & Media ───────────────────────────────────────────────────────

// An article: the quotes' carousel and the media carousel in its column,
// and the video playlist reaching wider, between short paragraphs.

export const MEDIA_STOPS = ["Quotes", "Media Carousel", "Video Playlist"]

const MEDIA_STEPS: Array<DemoStep> = [
  ...stretch("Quotes", ".ads-quote-carousel", CAROUSEL_DEMO),
  ...stretch(
    "Media Carousel",
    ".ads-media-carousel",
    starts(MEDIA_DEMO, ".ads-media-tabs")
  ),
  ...stretch(
    "Video Playlist",
    ".ads-playlist",
    MEDIA_DEMO.filter((step) => !step.on.startsWith(".ads-media-tabs"))
  ),
]

export function MediaPage() {
  return (
    <Window name="stg-ap-article" steps={MEDIA_STEPS}>
      <div className="ads-om-page">
        <div className="ads-om-article">
          <div className="ads-om-column stg-ap-head" aria-hidden>
            <Bar w="72%" h={40} r={8} />
            <Bar w={180} />
          </div>
          <ArticleText count={2} />
          <div className="ads-om-column">
            <QuoteCarousel />
          </div>
          <ArticleText count={2} />
          <div className="ads-om-column">
            <MediaCarousel />
          </div>
          <ArticleText count={2} />
          <div className="ads-om-wide">
            <VideoPlaylist />
          </div>
          <ArticleText count={2} />
        </div>
      </div>
    </Window>
  )
}
