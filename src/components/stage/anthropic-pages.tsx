import { useLayoutEffect, useRef, useState } from "react"
import {
  FORM_DEMO,
  STATS_DEMO,
} from "@/components/work/anthropic/pages/organisms-article"
import {
  FlyoutForm,
  FormDropdown,
  FormLink,
} from "@/components/work/anthropic/pages/organisms-article/form"
import { Stats } from "@/components/work/anthropic/pages/organisms-article/stats"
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
import {
  ChevronIcon,
  MenuIcon,
  SearchIcon,
} from "@/components/work/anthropic/pages/organisms-site/icons"
import { Wordmark } from "@/components/work/anthropic/pages/organisms-site/logo"
import { Button } from "@/components/work/anthropic/specimens"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Bar, Lines } from "@/components/work/claude/skeleton"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// Three of Anthropic.com's segments on the Stage, each one page in one
// figure, as Organisms: Posts is (./anthropic-post.tsx; Leo, 2026-12-09:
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
  nav,
  url,
  children,
}: {
  name: string
  steps: Array<DemoStep>
  over?: React.ReactNode
  /** The page's own header, in place of the skeleton one. */
  nav?: React.ReactNode
  /** The address in the browser's bar. */
  url?: string
  children: React.ReactNode
}) {
  return (
    <Specimen figure>
      <DemoCursor steps={steps}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          url={url}
          sizes={[["Desktop"], ["Tablet", 1023], ["Mobile", 639]]}
          className="stg-ap"
        >
          <div className={`stg-ap-stage ${name}`}>
            <div className="stg-ap-scroll">
              {nav ?? <SiteNav />}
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

// Each card and list on the page it is used on, laid out as anthropic.com
// lays that page out, with everything that is not one of them a skeleton
// (Leo, 2026-12-10: "cards and list previews should be how they're actually
// used on the site, not just in a long scroll in sections. one idea is the
// demo cursor clicks a link or uses the nav to go to another realistic
// skeleton page", then, of a first pass that set them on four plain pages:
// "we're still just dropping the components in, it should look like the
// actual website"). The window is a small site of five pages, their
// layouts read from the live site that day (its home page, News, and
// Research) and from the docs' Model template, and the demo cursor goes
// round it as a visitor would:
//
//   Home      a headline, a wide picture, three posts in a row (grid
//             items), and a row of cards to learn more from.
//   Model     by a press on one of those posts: the model's page, with the
//             latest updates in its column, its figures (stats), customers'
//             case studies, its downloads (assets), and a tout.
//   News      by the header's News: "Latest news" as a feature (a news
//             item) over four more posts (thumbnails), then all the news as
//             list items beside its filters.
//   Article   by a press on a post in that list: a post, with the related
//             list beside its text.
//   Research  by the header's Research: an introduction over the teams, a
//             feature (a news item, its picture at the right), and the
//             index of posts in its gallery view (grid items) under its
//             controls.
//
// The round starts over from the wordmark, which is home. The Stage names
// the five pages at its top left. Where the site has no page that shows a
// thing (the stats, case studies, downloads, and tout on the model's page),
// its place is my choice. The window keeps its height, so a change of page
// moves nothing round it; the new page starts from its top.

type SitePageKey = "home" | "model" | "news" | "article" | "research"

export const CARDS_STOPS = ["Home", "Model", "News", "Article", "Research"]

const PATHS: Record<SitePageKey, string> = {
  home: "anthropic.com",
  model: "anthropic.com/claude",
  news: "anthropic.com/news",
  article: "anthropic.com/news",
  research: "anthropic.com/research",
}

const index = INDEX_DEMO.filter(noGrip)

/** A press that goes to another page: the cursor rests there a moment. */
const visit = (on: string, stop: string, spot = on): DemoStep => ({
  on,
  click: true,
  rest: 700,
  spot,
  stop,
})

const CARDS_STEPS: Array<DemoStep> = [
  visit(".stg-ap-mark", "Home"),
  ...stretch(undefined, ".ads-post-grid", starts(CARDS_DEMO, ".ads-grid")),
  // A post pressed on the home page is the model's page.
  visit(".stg-ap-posts .ads-grid-item-title", "Model", ".ads-post-grid"),
  ...stretch(
    undefined,
    ".ads-updates",
    // (The docs' module scrolls in a window of its own; here it is the
    // page that does.)
    UPDATES_DEMO.filter((step) => step.scroll === undefined)
  ),
  ...stretch(undefined, ".ads-stats", STATS_DEMO),
  ...stretch(undefined, ".ads-cases", starts(CARDS_DEMO, ".ads-case")),
  ...stretch(undefined, ".stg-ap-assets", starts(CARDS_DEMO, ".ads-asset")),
  ...stretch(undefined, ".ads-tout", [
    { on: ".ads-tout .ads-oc-text-link", rest: 800 },
  ]),
  visit('.stg-ap-pill[data-page="news"]', "News"),
  ...stretch(undefined, ".ads-news", starts(index, ".ads-news")),
  ...stretch(undefined, ".stg-ap-thumbs", starts(index, ".ads-thumb")),
  ...stretch(
    undefined,
    ".ads-list-items",
    starts(index, ".ads-list-item").filter((step) => !step.idle)
  ),
  // A post pressed in the list is its article.
  visit(".stg-ap-posts .ads-list-item", "Article", ".ads-list-items"),
  ...stretch(undefined, ".ads-related", RELATED_DEMO.slice(0, 2)),
  visit('.stg-ap-pill[data-page="research"]', "Research"),
  ...stretch(undefined, ".ads-news", starts(index, ".ads-news").slice(0, 1)),
  ...stretch(undefined, ".ads-post-grid", starts(CARDS_DEMO, ".ads-grid")),
]

/** The site's header as it is at this window's width (the file's Tablet
 *  frame of 1121:8796, and the site below 1100px): the wordmark at the
 *  left, which is home, and at the right Try Claude, search, and the menu,
 *  all the system's own small tertiary buttons. Before Try Claude it keeps
 *  the two section pills the pages here are reached by, News and Research,
 *  which the site shows from 1100px; the page being shown has its pill
 *  filled, as on the site. (Leo, 2026-12-10: "our header navigation doesnt
 *  quite match the figma or the site"; it was the wordmark drawn small,
 *  two flat pills, and outlines standing in for the rest.) */
function SiteNav({
  page,
  go,
}: {
  /** The page showing, and how to go to another: without them it is the
   *  header alone, the wordmark, Try Claude, search, and the menu. */
  page?: SitePageKey
  go?: (to: SitePageKey) => void
}) {
  const pill = (to: SitePageKey, label: string, menu = false) => (
    <Button
      variant="tertiary"
      size="small"
      corner="round"
      icon={menu ? "trailing" : "none"}
      glyph={menu ? <ChevronIcon /> : undefined}
      className="stg-ap-pill"
      data-page={to}
      aria-current={
        page === to || (to === "news" && page === "article")
          ? "page"
          : undefined
      }
      onClick={() => go?.(to)}
    >
      {label}
    </Button>
  )
  return (
    <div className="stg-ap-nav">
      <button
        type="button"
        className="stg-ap-mark"
        aria-label="Home"
        tabIndex={go ? undefined : -1}
        onClick={() => go?.("home")}
      >
        <Wordmark />
      </button>
      <span>
        {go && pill("news", "News")}
        {go && pill("research", "Research", true)}
        <Button
          variant="tertiary"
          size="small"
          corner="round"
          icon="trailing"
          glyph={<ChevronIcon />}
          className="stg-ap-try"
          tabIndex={-1}
        >
          Try Claude
        </Button>
        <Button
          variant="tertiary"
          size="small"
          icon="only"
          glyph={<SearchIcon />}
          aria-label="Search"
          className="stg-ap-icon"
          tabIndex={-1}
        />
        <Button
          variant="tertiary"
          size="small"
          icon="only"
          glyph={<MenuIcon />}
          aria-label="Menu"
          className="stg-ap-icon"
          tabIndex={-1}
        />
      </span>
    </div>
  )
}

/** A section's bar, as the site's sections open: a label and, at the
 *  right, a date or a link, over a rule. */
function Banner({ right = 96 }: { right?: number }) {
  return (
    <div className="stg-ap-banner" aria-hidden>
      <Bar w={88} h={12} />
      <Bar w={right} h={12} />
    </div>
  )
}

/** The pressed-post wrapper: a press on a post's title, picture, or row
 *  inside it goes to that post's page. */
function Posts({
  on,
  to,
  className,
  children,
}: {
  on: string
  to: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`stg-ap-posts ${className ?? ""}`}
      onClick={(e) => {
        if (!(e.target as Element).closest(on)) return
        e.preventDefault()
        to()
      }}
    >
      {children}
    </div>
  )
}

/** The home page: the headline, a wide picture, three posts, more cards. */
function HomeSite({ open }: { open: () => void }) {
  return (
    <>
      <div className="stg-ap-headline" aria-hidden>
        <Bar w="82%" h={40} r={8} />
        <span>
          <Bar w="92%" h={40} r={8} />
          <Bar w="88%" h={40} r={8} />
          <Bar w="46%" h={40} r={8} />
        </span>
      </div>
      <div className="stg-ap-side">
        <div className="cds-skel stg-ap-film" aria-hidden />
      </div>
      <div className="stg-ap-side">
        <Posts on=".ads-grid-item" to={open} className="ads-oc-c">
          <div className="ads-post-grid stg-ap-three">
            {GRID.slice(0, 3).map(([tag, date, title, image], i) => (
              <TableGridItem
                key={i}
                tag={tag}
                date={date}
                title={title}
                image={image}
              />
            ))}
          </div>
        </Posts>
      </div>
      <div className="stg-ap-side stg-ap-last" aria-hidden>
        <Banner right={64} />
        <div className="stg-ap-learn">
          {[0, 1, 2].map((i) => (
            <span key={i}>
              <Bar w={72} h={10} />
              <Bar w="80%" h={22} />
              <Lines count={2} last="60%" />
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

/** The model's page: its hero, then a column with the latest updates, its
 *  figures, the case studies, its downloads, and a tout. */
function ModelSite() {
  return (
    <>
      <div className="stg-ap-modelhero" aria-hidden>
        <Bar w="min(420px, 70%)" h={56} r={10} />
        <Lines count={2} last="72%" />
        <span className="flex gap-2">
          <Bar w={112} h={36} r={8} />
          <Bar w={128} h={36} r={8} className="cds-skel-outline" />
        </span>
      </div>
      <div className="stg-ap-side">
        <div className="mx-auto flex w-[600px] max-w-full flex-col gap-10">
          <LatestUpdates />
          <span aria-hidden className="flex flex-col gap-4">
            <Bar w={220} h={20} />
            <Lines count={3} last="64%" />
          </span>
        </div>
      </div>
      <div className="ads-lr-page stg-ap-block">
        <div className="ads-lr-column">
          <Stats />
          <Lines count={2} last="58%" />
        </div>
      </div>
      <div className="stg-ap-side stg-ap-last">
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
            <div className="stg-ap-assets flex flex-wrap items-start justify-center gap-6">
              <AssetItem />
              <AssetItem image={false} />
            </div>
          </div>
          <div className="stg-ap-group items-center">
            <ToutCard />
          </div>
        </div>
      </div>
    </>
  )
}

/** The newsroom: "Latest news", a feature over four more posts; then all
 *  the news, a list beside its filters. */
function NewsSite({ read }: { read: () => void }) {
  return (
    <div className="stg-ap-side stg-ap-last stg-ap-tight">
      <div className="ads-oc-c stg-ap-run">
        <div className="stg-ap-group">
          <Banner />
          <NewsItem />
          <div className="stg-ap-thumbs">
            <NewsThumb />
            <NewsThumb style="right" />
            <NewsThumb style="smaller" />
            <NewsThumb style="text" />
          </div>
        </div>
        <div className="stg-ap-group">
          <Banner right={56} />
          <div className="stg-ap-all">
            <div className="stg-ap-filters" aria-hidden>
              <Bar w={120} h={28} r={8} />
              {[88, 116, 72, 104, 96].map((w) => (
                <Bar key={w} w={w} h={12} />
              ))}
            </div>
            <Posts on=".ads-list-item" to={read}>
              <ListItems />
            </Posts>
          </div>
        </div>
      </div>
    </div>
  )
}

/** An article: its head and picture, and the related list beside its text. */
function ArticleSite() {
  return (
    <div className="stg-ap-side stg-ap-last">
      <div className="ads-oc-c">
        <div className="ads-rel-article">
          <div className="stg-ap-arthead" aria-hidden>
            <Bar w={120} h={12} />
            <Bar w="86%" h={36} r={8} />
            <Bar w="58%" h={36} r={8} />
            <Bar w={180} />
          </div>
          <SkelText count={3} />
          <RelatedList />
          <SkelText count={3} />
          <SkelHeading line={false} />
          <SkelText count={3} />
          <SkelText count={2} />
        </div>
      </div>
    </div>
  )
}

/** Research: an introduction over the teams, a feature, and the index of
 *  posts in its gallery view, under its controls. */
function ResearchSite({ read }: { read: () => void }) {
  return (
    <>
      <div className="stg-ap-intro" aria-hidden>
        <span>
          <Bar w="96%" h={22} />
          <Bar w="90%" h={22} />
          <Bar w="52%" h={22} />
        </span>
        <div className="stg-ap-teams">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="cds-skel-outline">
              <Bar w="56%" h={14} />
              <Bar w={56} h={10} />
              <Lines count={2} last="70%" />
            </span>
          ))}
        </div>
      </div>
      <div className="stg-ap-side stg-ap-last">
        <div className="ads-oc-c stg-ap-run">
          <NewsItem flip />
          <div className="stg-ap-group">
            <div className="stg-ap-controls" aria-hidden>
              <Bar w={96} h={12} />
              <span>
                <Bar w={84} h={28} r={8} className="cds-skel-outline" />
                <i />
                <Bar w={116} h={28} r={8} className="cds-skel-outline" />
                <Bar w={116} h={28} r={8} className="cds-skel-outline" />
                <Bar w={168} h={28} r={8} className="cds-skel-outline" />
              </span>
            </div>
            <Posts on=".ads-grid-item" to={read}>
              <div className="ads-post-grid" data-view="Gallery">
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
            </Posts>
            <span className="flex justify-center" aria-hidden>
              <Bar w={104} h={36} r={8} className="cds-skel-outline" />
            </span>
          </div>
        </div>
      </div>
    </>
  )
}

export function CardsListsPage() {
  const [page, setPage] = useState<SitePageKey>("home")
  const body = useRef<HTMLDivElement>(null)
  // A page gone to starts from its top, before it is painted.
  useLayoutEffect(() => {
    body.current?.closest(".stg-ap-scroll")?.scrollTo(0, 0)
  }, [page])
  const read = () => setPage("article")
  return (
    <Window
      name="stg-ap-index"
      steps={CARDS_STEPS}
      url={PATHS[page]}
      nav={<SiteNav page={page} go={setPage} />}
    >
      <div ref={body} key={page} className="stg-ap-page" data-site-page={page}>
        {page === "home" && <HomeSite open={() => setPage("model")} />}
        {page === "model" && <ModelSite />}
        {page === "news" && <NewsSite read={read} />}
        {page === "article" && <ArticleSite />}
        {page === "research" && <ResearchSite read={read} />}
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
