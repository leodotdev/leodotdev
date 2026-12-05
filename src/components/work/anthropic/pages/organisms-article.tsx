import { useState } from "react"
import { ArticlePage } from "@/components/work/anthropic/pages/organisms-article/hero"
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
import { useTypes } from "@/components/work/claude/types"
import { Resizable } from "@/components/work/claude/resizable"
import { Bar, Lines } from "@/components/work/claude/skeleton"
import { Section, Specimen } from "@/components/work/claude/ui"
import { SkelNav } from "@/components/work/anthropic/pages/organisms-content/shared"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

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

// The hero's demo cursor: the hero, then its contents and metadata, then
// the page narrowed, where the contents fold into a bar, to a phone's width.
const TOC = ".ads-art-toc, .ads-art-meta"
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
  // The contents and the metadata, picked out of the page: parts beside
  // the text, a line of metadata, and more of it.
  { on: ".ads-toc-row", text: "03", click: true, rest: 900, spot: TOC },
  { on: ".ads-toc-row", text: "06", click: true, rest: 1200, spot: TOC },
  { on: ".ads-meta-info", rest: 2200, spot: TOC },
  { on: ".ads-meta-more", click: true, rest: 1200, spot: TOC },
  { on: ".ads-toc-row", text: "02", click: true, rest: 900, spot: TOC },
  // Narrower, the contents fold into a bar under the header.
  { on: ".cds-resize-grip", nth: 1, drag: 800, rest: 600 },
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
  { on: ".cds-resize-grip", nth: 1, drag: 640, rest: 1200 },
  { on: ".cds-resize-grip", nth: 1, drag: 420, rest: 600 },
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

const HERO_TYPES = [
  ["news", "News"],
  ["team", "Team"],
] as const

/**
 * The Article Hero's one figure, which shows its two types in turn, a round
 * of the demo cursor each, carried by the wave (Leo, 2026-12-04: "article
 * hero 1st fig doesnt show the 2 types"; there was a figure for each, and
 * at the width they open at the two looked alike). Under the figure, on the
 * line with its layout's name, the types are named, the one showing marked:
 * a press on the other shows it, and the figure stays on the visitor's pick.
 */
function HeroFigure() {
  const { type, onRound, mark, names } = useTypes(HERO_TYPES)
  return (
    <Specimen figure>
      <DemoCursor steps={HERO_DEMO} onRound={onRound}>
        <Resizable
          label="Page width"
          min={360}
          bleed
          sizes={ARTICLE_SIZES}
          className="h-[640px] sm:h-[900px]"
        >
          <ArticlePage type={type} />
        </Resizable>
      </DemoCursor>
      {mark}
      {names}
    </Specimen>
  )
}

function ArticleDoc() {
  return (
    <Section>
      <HeroFigure />
    </Section>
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
      {/* One figure (Leo, 2026-12-04: "remove stat item, no need to show
          the master component and it's variants"; the Stat Item's six were
          a figure of their own above it). */}
      <Section>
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
              <InText before={1} after={1}>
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

// The form in a long read, in the three places the file puts it, each
// picked out in turn (Leo, 2026-12-04: one figure in place of three): it
// opens the form under its button and fills it in, chooses, and sends;
// rests on the button that leads away to it; and opens the panel from the
// side with the button further down, fills in two fields, and closes it.
// Its note is the names of the section's four boards.
const DROP = ".ads-form-dropdown"
const FLY = ".ads-form-flyout"
const FORM_DEMO: Array<DemoStep> = [
  {
    on: ".ads-form-dropdown-button",
    click: "open",
    rest: 600,
    spot: DROP,
    note: {
      kind: "concept",
      title: "External - Dropdown",
      on: DROP,
      text: "I laid the form out for each of its four placements.",
    },
  },
  {
    on: `${DROP} .ads-input:not(.ads-select)`,
    nth: 0,
    type: "Ada",
    spot: DROP,
  },
  {
    on: `${DROP} .ads-input:not(.ads-select)`,
    nth: 1,
    type: "Lovelace",
    spot: DROP,
  },
  {
    on: `${DROP} .ads-input:not(.ads-select)`,
    nth: 2,
    type: "ada@example.com",
    spot: DROP,
  },
  { on: `${DROP} .ads-select`, nth: 0, click: "open", rest: 600, spot: DROP },
  { on: '[role="option"]', text: "Option 2", click: true, spot: DROP },
  // The labels: the first four are the radios', the next four the boxes'.
  { on: `${DROP} .ads-choice`, nth: 1, click: true, spot: DROP },
  { on: `${DROP} .ads-choice`, nth: 4, click: true, spot: DROP },
  {
    on: `${DROP} .ads-btn[type='submit']`,
    click: true,
    rest: 800,
    spot: DROP,
  },
  { on: `${DROP} .ads-choice`, nth: 4, click: true },
  { on: ".ads-form-dropdown-button", click: "close", rest: 600 },
  { on: ".ads-form-link", rest: 1400, spot: ".ads-form-link" },
  { on: ".ads-form-open", click: true, rest: 600, spot: ".ads-form-open" },
  { on: `${FLY} .ads-input:not(.ads-select)`, nth: 0, type: "Ada" },
  {
    on: `${FLY} .ads-input:not(.ads-select)`,
    nth: 2,
    type: "ada@example.com",
  },
  { on: ".ads-form-flyout-head .ads-btn", click: true, rest: 600 },
  { on: ".ads-lr-page", scroll: 0, rest: 600 },
]

/**
 * A long read with the form in it three ways: under a button that opens it
 * in the text, behind a button that leads away, and in a panel from the
 * side, which a button further down opens over the page.
 */
function FormPage() {
  const [open, setOpen] = useState(false)
  return (
    <div className="ads-form-stage">
      <div className="ads-lr-page" data-scrolls>
        <div className="ads-lr-column">
          <Lines count={4} last="72%" />
          <FormDropdown />
          <Lines count={4} last="58%" />
          <div className="ads-form-link">
            <FormLink />
          </div>
          <Lines count={4} last="66%" />
          <Bar w="40%" h={20} />
          <Lines count={3} last="48%" />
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
          <Lines count={5} last="62%" />
        </div>
      </div>
      <FlyoutForm open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function FormDoc() {
  return (
    <Section>
      <Specimen figure>
        <DemoCursor steps={FORM_DEMO}>
          <div className="h-[640px] sm:h-[720px]">
            <FormPage />
          </div>
        </DemoCursor>
      </Specimen>
    </Section>
  )
}

export const ORGANISMS_ARTICLE: Record<string, () => React.ReactNode> = {
  article: ArticleDoc,
  "article-typography": ArticleTypographyDoc,
  stats: StatsDoc,
  form: FormDoc,
}
