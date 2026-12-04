import { useEffect, useRef, useState } from "react"
import { createPortal, flushSync } from "react-dom"
import { ArticlePage } from "@/components/work/anthropic/pages/organisms-article/hero"
import {
  FlyoutForm,
  FormDropdown,
  FormLink,
  InterestForm,
} from "@/components/work/anthropic/pages/organisms-article/form"
import {
  StatItem,
  Stats,
} from "@/components/work/anthropic/pages/organisms-article/stats"
import {
  ArticleText,
  Blockquote,
  Citation,
  DropCapParagraph,
  Footnote,
  FootnoteNote,
  FINDINGS,
  LeadList,
  PARAGRAPHS,
  SpotlightQuote,
  TextLink,
} from "@/components/work/anthropic/pages/organisms-article/typography"
import { Button } from "@/components/work/anthropic/specimens"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { wave } from "@/lib/wave"
import { Resizable } from "@/components/work/claude/resizable"
import { Bar, Lines } from "@/components/work/claude/skeleton"
import { Cell, Section, Specimen } from "@/components/work/claude/ui"
import { SkelNav } from "@/components/work/anthropic/pages/organisms-content/shared"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import type {
  StatSize,
  StatType,
} from "@/components/work/anthropic/pages/organisms-article/stats"

// The organisms article chapters of the Anthropic.com docs: each chapter's slug
// (as listed in ../docs.ts) and the component that draws it. The organisms
// themselves are in ./organisms-article/, exported for the templates to use.

/**
 * A stretch of a piece's text as a skeleton, with something real in it: the
 * column a long piece's text keeps to, lines before and after.
 */
function InText({
  before = 2,
  after = 1,
  children,
}: {
  before?: number
  after?: number
  children: React.ReactNode
}) {
  return (
    <div className="ads-lr-page">
      <div className="ads-lr-column">
        {Array.from({ length: before }, (_, i) => (
          <Lines key={`b${i}`} count={4} last={i % 2 ? "54%" : "72%"} />
        ))}
        {children}
        {Array.from({ length: after }, (_, i) => (
          <Lines key={`a${i}`} count={4} last="64%" />
        ))}
      </div>
    </div>
  )
}

// What the demo cursor tries on the hero, which it keeps in view: a button,
// a part in the contents, and the mission pillar's note; then the page at a
// desktop's width, where the contents fold into the bar (opened and shut)
// and the metadata lines up under the picture (its authors shown in full),
// a tablet's, and a phone's. Its notes are the file's: the "Analysis hero"
// component's variants and what each holds, and the Tooltip its "Analysis
// Metadata" section sets on a label.
const HERO_DEMO: Array<DemoStep> = [
  {
    on: ".ads-art-ctas .ads-btn",
    nth: 0,
    rest: 700,
    note: {
      kind: "concept",
      title: "Analysis hero",
      on: ".ads-art-title",
      text: "With the team, I laid the hero out for all six device sizes and worked out what gives way as it narrows.",
    },
  },
  { on: ".ads-art-toc .ads-toc-row", text: "05", rest: 700 },
  {
    on: ".ads-meta-info",
    rest: 2200,
  },
  { on: ".cds-resize-grip", nth: 1, drag: 800, rest: 600 },
  { on: ".ads-toc-bar-toggle", click: "open", rest: 1200 },
  { on: ".ads-toc-bar-toggle", click: "close", rest: 300 },
  {
    on: ".ads-meta-more",
    click: true,
    rest: 1200,
  },
  { on: ".cds-resize-grip", nth: 1, drag: 640, rest: 1200 },
  {
    on: ".cds-resize-grip",
    nth: 1,
    drag: 420,
    rest: 1600,
  },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

// The Team hero's cursor only narrows it, through the same widths. Its
// note is what the Team variants' metadata has where News has Category.
// What the demo cursor does with the contents of a piece: goes to three
// parts beside the text, then at a desktop's width and a phone's picks
// parts from the bar they fold into, and goes back to the top. Its notes
// are the boards of the file's "Analysis Table of contents" section and
// the bar its narrower heroes have.
const TOC_DEMO: Array<DemoStep> = [
  { on: ".ads-toc-row", text: "02", click: true },
  { on: ".ads-meta-info", rest: 2200 },
  { on: ".ads-meta-more", click: true, rest: 1200 },
  {
    on: ".ads-toc-row",
    text: "03",
    click: true,
    rest: 900,
  },
  { on: ".ads-toc-row", text: "06", click: true, rest: 1400 },
  { on: ".ads-toc-row", text: "02", click: true, rest: 1200 },
  { on: ".cds-resize-grip", nth: 1, drag: 800 },
  {
    on: ".ads-toc-bar-toggle",
    click: "open",
    rest: 600,
    note: {
      kind: "direction",
      title: "Contents bar",
      on: ".ads-toc-bar",
      text: "Folding the contents into a bar on smaller screens was a device-size call I worked through with the team.",
    },
  },
  { on: ".ads-toc-bar .ads-toc-row", text: "04", click: true, rest: 1400 },
  { on: ".cds-resize-grip", nth: 1, drag: 420 },
  { on: ".ads-toc-bar-toggle", click: "open", rest: 600 },
  { on: ".ads-toc-bar .ads-toc-row", text: "07", click: true, rest: 1400 },
  { on: ".ads-art-scroll", scroll: 0, rest: 800 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

/** The sizes the article's figures name: the file's devices it follows. */
const ARTICLE_SIZES: Array<[string, number?]> = [
  ["Desktop XXL"],
  ["Desktop LG", 959],
  ["Tablet MD", 719],
  ["Mobile XS", 559],
]

/**
 * The top of a piece in a window, as a figure the grips narrow. A hero's
 * figure (`whole`) is tall enough to show all of the widest hero, metadata
 * and all, as the file's frames do.
 */
function ArticleFigure({
  steps,
  spotlight,
}: {
  steps: Array<DemoStep>
  /** The parts the figure is about, picked out as it starts. */
  spotlight?: string
}) {
  return (
    <Specimen figure>
      <DemoCursor steps={steps} spotlight={spotlight}>
        <Resizable
          label="Page width"
          min={360}
          bleed
          sizes={ARTICLE_SIZES}
          className="h-[640px] sm:h-[780px]"
        >
          <ArticlePage />
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}

type HeroType = "news" | "team"

/**
 * The Article Hero's one figure, which shows its two types in turn, a round
 * of the demo cursor each, carried by the wave (Leo, 2026-12-04: "article
 * hero 1st fig doesnt show the 2 types"; there was a figure for each, and
 * at the width they open at the two looked alike). Under the figure, on the
 * line with its layout's name, the types are named, the one showing marked:
 * a press on the other shows it, and the figure stays on the visitor's pick.
 */
function HeroFigure() {
  const [type, setType] = useState<HeroType>("news")
  const [line, setLine] = useState<HTMLElement | null>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const picked = useRef(false)
  useEffect(() => {
    setLine(
      marker.current
        ?.closest("figure")
        ?.querySelector<HTMLElement>(":scope > .fig-size") ?? null
    )
  }, [])
  const show = (next: HeroType) => {
    const figure = marker.current
      ?.closest("figure")
      ?.querySelector(".cds-resize")
    if (next === type) return
    void wave(figure ?? null, () => flushSync(() => setType(next)))
  }
  return (
    <Specimen figure>
      <DemoCursor
        steps={HERO_DEMO}
        onRound={(round) => {
          if (!picked.current) show(round % 2 ? "team" : "news")
        }}
      >
        <Resizable
          label="Page width"
          min={360}
          bleed
          sizes={ARTICLE_SIZES}
          className="h-[640px] sm:h-[900px]"
        >
          <ArticlePage type={type} />
        </Resizable>
        <span ref={marker} hidden />
      </DemoCursor>
      {line &&
        createPortal(
          <span className="fig-type">
            {(["news", "team"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === type}
                onClick={() => {
                  picked.current = true
                  show(t)
                }}
              >
                {t === "news" ? "News" : "Team"}
              </button>
            ))}
          </span>,
          line
        )}
    </Specimen>
  )
}

function ArticleDoc() {
  return (
    <>
      <Section
        title="Article Hero"
        caption="Two types: News, half its headline in the serif and its picture narrower, and Team, all sans, its picture the page’s width. At the widest the contents run down the left and the metadata down the right; narrower, the contents fold into a bar under the header and the metadata lines up under the picture."
      >
        <HeroFigure />
      </Section>
      <Section
        title="Analysis Metadata & Table of Contents"
        caption="Each line of metadata pairs a label with a value, a list, or share links, and a label can carry a note. The contents number each part and mark the one being read, beside the text at the widest size and in the bar under the header narrower."
      >
        {/* One figure, the two in their page, picked out as it starts
            (Leo, 2026-12-04: "instead of 2 figs, 1 showing component, 1
            showing use case preview, just show the preview"; the two
            stood alone in a figure of their own above it). */}
        <ArticleFigure
          steps={TOC_DEMO}
          spotlight=".ads-art-toc, .ads-art-meta"
        />
      </Section>
    </>
  )
}

// Article Typography is one figure (Leo, 2026-12-04: "lets consolidate
// Article Typography into 1 figure with realistic skeletons, but
// showcasing each current subsection"; it was four, the Long Read, the
// drop caps, the quotes, and the citation, footnote, and link, each on its
// own): a piece's page in a window, its header, headline, and running text
// as a skeleton, and in the text, for real, a paragraph opening with a
// drop cap in small caps, the citation, footnotes, and links, a part's
// heading over a list, the spotlight quote, and the blockquote. The demo cursor goes down the page
// to each in turn, and each is picked out as it gets there (`spot`). The
// page is shown whole, with nothing scrolling in it, and its skeleton text
// is short, only spacing the real parts. The notes are the two the
// figures had: the contextual footnote's and the
// blockquote's.
const TYPOGRAPHY_DEMO: Array<DemoStep> = [
  {
    on: ".ads-lr-drop",
    idle: true,
    at: [0.5, 0.5],
    rest: 2200,
    spot: ".ads-lr-drop",
  },
  // (The paragraphs whole first, so the cards open in view.)
  {
    on: ".ads-lr-refs",
    idle: true,
    at: [0.5, 0.5],
    rest: 600,
    spot: ".ads-lr-refs",
  },
  { on: ".ads-lr-citation", rest: 2400, spot: ".ads-lr-refs, .ads-lr-card" },
  {
    on: ".ads-lr-refs .ads-lr-link:not(.ads-lr-citation)",
    rest: 700,
    spot: ".ads-lr-refs",
  },
  {
    on: "button.ads-lr-mark",
    click: "open",
    rest: 2000,
    spot: ".ads-lr-refs, .ads-lr-card",
    note: {
      kind: "concept",
      title: "Contextual footnote",
      on: ".ads-lr-card[data-kind='note']",
      text: "I built both kinds of footnote from the same tooltip, to keep the system small.",
    },
  },
  {
    on: ".ads-lr-card-close",
    click: true,
    rest: 400,
    spot: ".ads-lr-refs, .ads-lr-card",
  },
  {
    on: ".ads-lr-findings",
    idle: true,
    at: [0.5, 0.5],
    rest: 1800,
    spot: ".ads-lr-findings",
  },
  {
    on: ".ads-lr-spotlight",
    idle: true,
    at: [0.5, 0.5],
    rest: 2200,
    spot: ".ads-lr-spotlight",
  },
  {
    on: ".ads-lr-blockquote",
    idle: true,
    at: [0.5, 0.5],
    rest: 1200,
    spot: ".ads-lr-blockquote",
    note: {
      kind: "concept",
      title: "Blockquote",
      on: ".ads-lr-blockquote",
      text: "I set its type from the ramp we built, not by eye.",
    },
  },
]

/** A paragraph of the piece's running text, as a skeleton: short, since
    it only spaces the real parts. */
function SkelPara({
  count = 2,
  last = "64%",
}: {
  count?: number
  last?: string
}) {
  return <Lines count={count} last={last} className="ads-lr-skel-para" />
}

/**
 * A piece's page with each of its text's parts in it, real, and the rest a
 * skeleton: the site's header, the piece's topic, headline, and byline,
 * then its column of text.
 */
function TypographyPage() {
  return (
    <div className="ads-lr-page">
      <div className="ads-lr-skel-top">
        <SkelNav />
      </div>
      <div className="ads-lr-column">
        <div className="ads-lr-skel-head" aria-hidden>
          <Bar w="72%" h={40} r={8} />
          <Bar w={180} />
        </div>
        <ArticleText>
          <DropCapParagraph size={1} lead="Millions of people">
            {PARAGRAPHS.millions.slice("Millions of people".length)}
          </DropCapParagraph>
          <SkelPara />
          <div className="ads-lr-refs">
            <p>
              To test <Citation>Anthropic Interviewer</Citation>, we had it run
              1,250 interviews with professionals—the general workforce
              (N=1,000), scientists (N=125), and creatives (N=125)—about their
              views on AI.
              <Footnote n={1} />
            </p>
            <FootnoteNote n={1} />
            <p>
              If we want a comprehensive picture of AI’s changing role in
              people’s lives, we need to ask people{" "}
              <TextLink>directly</TextLink>.<Footnote n={2} contextual />
            </p>
          </div>
          <SkelPara last="48%" />
          <div className="ads-lr-findings">
            <h3 className="ads-heading-5">What we found</h3>
            <LeadList items={FINDINGS} />
          </div>
          <SkelPara />
          <SpotlightQuote size="large" />
          <SkelPara last="72%" />
          <Blockquote size="large" />
          <SkelPara last="56%" />
        </ArticleText>
      </div>
    </div>
  )
}

function ArticleTypographyDoc() {
  return (
    <Section>
      <Specimen figure>
        <DemoCursor steps={TYPOGRAPHY_DEMO}>
          <Resizable
            label="Page width"
            min={360}
            bleed
            sizes={[["Desktop"], ["Mobile", 559]]}
          >
            {/* The whole page, with nothing to scroll (Leo, 2026-12-04:
                "make the article typography fig long, no scroll"), so the
                figure is as tall as the page is at its width, and the demo
                cursor leaves the grips alone. */}
            <TypographyPage />
          </Resizable>
        </DemoCursor>
      </Specimen>
    </Section>
  )
}

const STAT_TYPES: Array<[StatType, string]> = [
  ["center", "Center"],
  ["left", "Left"],
  ["single", "Single"],
]
const STAT_SIZES: Array<[StatSize, string]> = [
  ["medium", "Medium"],
  ["large", "Large"],
]

// Its notes are the "Stats" component's properties and the two boards of
// the file's "Stats" section.
const STATS_DEMO: Array<DemoStep> = [
  {
    on: ".ads-stats .ads-btn",
    nth: 1,
    click: true,
    rest: 600,
  },
  { on: ".ads-stats .ads-btn", nth: 1, click: true, rest: 900 },
  {
    on: ".ads-stats .ads-btn",
    nth: 0,
    click: true,
    rest: 900,
  },
  { on: ".cds-resize-grip", nth: 1, drag: 400 },
  { on: ".ads-stats .ads-btn", nth: 1, click: true, rest: 900 },
  { on: ".ads-stats .ads-btn", nth: 1, click: true, rest: 900 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000 },
]

function StatsDoc() {
  return (
    <>
      <Section
        title="Stat Item"
        caption="Three types, Center, Left, and Single, each Medium or Large: a figure over its description and caption, or beside them."
      >
        <Specimen
          figure
          className="grid gap-x-8 gap-y-10 p-6 md:grid-cols-2 md:p-10"
        >
          {STAT_TYPES.map(([type, typeName]) =>
            STAT_SIZES.map(([size, sizeName]) => (
              <Cell
                key={`${size}-${type}`}
                label={`${typeName}, ${sizeName}`}
                className="!block"
              >
                <StatItem type={type} size={size} />
              </Cell>
            ))
          )}
        </Specimen>
      </Section>
      <Section
        title="Stats"
        caption="In a piece’s text, stats turn in pages, two at a time and one on a phone, with pagination under them. A single stat stands alone."
      >
        <Specimen figure>
          <DemoCursor
            steps={STATS_DEMO}
            spotlight=".ads-stats, .ads-stats-single"
          >
            <Resizable
              label="Page width"
              min={360}
              bleed
              sizes={[["Desktop"], ["Mobile", 479]]}
              className="min-h-[760px] sm:h-[760px]"
            >
              <InText before={2} after={1}>
                <Stats />
                <Lines count={4} last="58%" />
                <div className="ads-stats-single">
                  <StatItem type="single" />
                </div>
              </InText>
            </Resizable>
          </DemoCursor>
        </Specimen>
      </Section>
    </>
  )
}

// Its note is the section's own title, and the file's separate Form page.
const FORM_DEMO: Array<DemoStep> = [
  {
    on: ".ads-input:not(.ads-select)",
    nth: 0,
    type: "Ada",
  },
  { on: ".ads-input:not(.ads-select)", nth: 1, type: "Lovelace" },
  { on: ".ads-input:not(.ads-select)", nth: 2, type: "ada@example.com" },
  { on: ".ads-select", nth: 0, click: "open", rest: 600 },
  { on: '[role="option"]', text: "Option 2", click: true },
  // The labels: the first four are the radios', the next four the boxes'.
  { on: ".ads-form .ads-choice", nth: 1, click: true },
  { on: ".ads-form .ads-choice", nth: 4, click: true },
  { on: ".ads-form .ads-choice", nth: 6, click: true },
  { on: ".ads-form .ads-btn[type='submit']", click: true, rest: 800 },
  { on: ".ads-form .ads-choice", nth: 4, click: true },
  { on: ".ads-form .ads-choice", nth: 6, click: true, rest: 600 },
]

// Its note, and the fly-out's, are the names of the section's four boards.
const PLACES_DEMO: Array<DemoStep> = [
  {
    on: ".ads-form-dropdown-button",
    click: "open",
    rest: 600,
    note: {
      kind: "concept",
      title: "External - Dropdown",
      on: ".ads-form-dropdown",
      text: "I laid the form out for each of its four placements.",
    },
  },
  { on: ".ads-input:not(.ads-select)", nth: 0, type: "Ada" },
  { on: ".ads-lr-page", scroll: 60 },
  { on: ".ads-lr-page", scroll: 0, rest: 600 },
  { on: ".ads-form-dropdown-button", click: "close", rest: 1200 },
]

const FLYOUT_DEMO: Array<DemoStep> = [
  {
    on: ".ads-form-flyout .ads-input:not(.ads-select)",
    nth: 0,
    type: "Ada",
  },
  {
    on: ".ads-form-flyout .ads-input:not(.ads-select)",
    nth: 2,
    type: "ada@example.com",
  },
  { on: ".ads-form-flyout-head .ads-btn", click: true, rest: 600 },
  { on: ".ads-form-open", click: true, rest: 1400 },
]

/** The flyout over a piece, with the button in the text that opens it. */
function FlyoutFigure() {
  const [open, setOpen] = useState(true)
  return (
    <div className="ads-form-stage">
      <InText before={2} after={3}>
        <div>
          <Button
            variant="secondary"
            size="large"
            className="ads-form-open"
            onClick={() => setOpen(true)}
          >
            Subscribe
          </Button>
        </div>
      </InText>
      <FlyoutForm open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function FormDoc() {
  return (
    <>
      <Section
        title="Fields"
        caption="Text fields, some with a hint under their label, two dropdowns, radios and checkboxes, a note, and a send button."
      >
        <Specimen figure>
          <DemoCursor
            steps={FORM_DEMO}
            className="flex justify-center px-6 py-10 md:py-14"
          >
            <InterestForm className="ads-form-solo" />
          </DemoCursor>
        </Specimen>
      </Section>
      <Section
        title="In a Long Read"
        caption="The file places the form in a piece’s text, behind a button that leads away or one that opens it underneath, and in a panel from the side."
      >
        <Specimen figure>
          <DemoCursor
            steps={PLACES_DEMO}
            // Both places: the form opening under its button, and the link away.
            spotlight=".ads-form-dropdown, .ads-lr-column > div:not(.ads-form-dropdown) > .ads-btn"
          >
            <div className="h-[560px] sm:h-[640px]">
              <div className="ads-lr-page" data-scrolls>
                <div className="ads-lr-column">
                  <Lines count={4} last="72%" />
                  <FormDropdown />
                  <Lines count={4} last="58%" />
                  <div>
                    <FormLink />
                  </div>
                  <Lines count={4} last="66%" />
                  <Bar w="40%" h={20} />
                  <Lines count={5} last="48%" />
                </div>
              </div>
            </div>
          </DemoCursor>
        </Specimen>
        <Specimen figure>
          <DemoCursor steps={FLYOUT_DEMO} spotlight=".ads-form-flyout">
            <div className="h-[640px] sm:h-[720px]">
              <FlyoutFigure />
            </div>
          </DemoCursor>
        </Specimen>
      </Section>
    </>
  )
}

export const ORGANISMS_ARTICLE: Record<string, () => React.ReactNode> = {
  article: ArticleDoc,
  "article-typography": ArticleTypographyDoc,
  stats: StatsDoc,
  form: FormDoc,
}
