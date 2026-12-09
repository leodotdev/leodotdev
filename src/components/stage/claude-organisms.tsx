import { TbArrowUp, TbChartDots3, TbDatabase, TbStack2 } from "react-icons/tb"
import { Resizable } from "@/components/work/claude/resizable"
import {
  SkeletonHeader,
  SkeletonImage,
  SkeletonLogos,
  SkeletonPage,
} from "@/components/work/claude/skeleton"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { ReadCard } from "@/components/work/claude/pages/artifacts"
import { LinkCard } from "@/components/work/claude/pages/cards"
import {
  Accordion,
  Carousel,
  Select,
  Tabs,
} from "@/components/work/claude/pages/disclosure"
import { Header } from "@/components/work/claude/pages/headers"
import { ProofLogo } from "@/components/work/claude/pages/proof"
import { Button } from "@/components/work/claude/specimens"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Pic } from "@/components/work/pic"

// Three of the Claude.com organisms' segments on the Stage, each one view
// where it was parts picked by name at the Stage's top left (Leo,
// 2026-12-09: "bento these", of Page Heroes, Headers & Feature Highlight;
// then of Cards, Artifacts & Marginalia & Carousel; then of Tabs, Select,
// Accordion, Proof & Logo Wall & Video). The first is a page in a browser's
// window, below; the other two are bento boxes. A tile is one of the docs' own
// components (pages/*.tsx), alone, where the docs show it in a skeleton of
// its page; one demo cursor goes from tile to tile, as on the molecules.
// The artifact viewer, the video card, and the videos are too large for a
// tile and are left to the docs. Laid out by `.stg-bento` in src/stage.css.

const quiet = { "data-wave-hover": "off", "data-wave-manual": true } as const

const tile = "stg-bento-tile"

// ── Heroes, Headers & Features ───────────────────────────────────────────

// These three are one page in a browser's window, not a bento (Leo,
// 2026-12-09, of the bento they were for an hour: "show heroes and headers
// in a browser fig also, w/ realistic skeleton around them, just like nav
// and footer before them"): the hero under a skeleton of the site's header,
// then, down the page, a section's header and its features for real, with
// skeleton sections between and after, as on a Solutions page. The Stage
// scrolls down the page as the demo cursor gets to each.

const FEATURE =
  "Connect essential data sources like S&P Global, Daloopa, and internal systems in one interface. Every data point links directly to its source, for instant verification."

const OPENERS: Array<DemoStep> = [
  { on: ".cds-hero .cds-btn", click: true, rest: 900 },
  { on: ".cds-hero img", rest: 1400 },
  { on: ".cds-header .cds-btn", text: "Primary", click: true, rest: 600 },
  { on: ".cds-header .cds-btn", text: "Secondary", rest: 900 },
  { on: ".cds-feature .cds-card-title", nth: 0, rest: 900 },
  { on: ".cds-feature .cds-card-title", nth: 1, rest: 900 },
  { on: ".cds-feature .cds-card-title", nth: 2, rest: 1400 },
]

export function OpenersPage() {
  return (
    <Specimen figure>
      {/* No padding: the page fills the figure. */}
      <DemoCursor steps={OPENERS}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          sizes={[["Desktop"], ["Tablet", 719], ["Mobile", 560]]}
          className="min-h-[840px]"
        >
          <SkeletonPage
            rest={
              <>
                <SkeletonLogos />
                <div className="cds-skel-slot">
                  <Header size="p3" />
                </div>
                <div className="cds-skel-slot">
                  <div className="cds-features">
                    {[TbStack2, TbDatabase, TbChartDots3].map((Icon, i) => (
                      <div key={i} className="cds-feature">
                        <Icon aria-hidden />
                        <div>
                          <div className="cds-card-title">
                            Unified intelligence
                          </div>
                          <p>{FEATURE}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <SkeletonHeader line />
                <SkeletonImage />
              </>
            }
          >
            <div className="cds-hero">
              <div className="cds-hero-columns">
                <div className="cds-hero-copy">
                  <h3>Navigating AI in education together</h3>
                  <div className="cds-hero-copy">
                    <p className="cds-hero-lead m-0">
                      Claude helps universities maintain academic integrity
                      while incorporating AI tools in education, with
                      Anthropic’s commitment to safety.
                    </p>
                    <Button size="large">Speak with our Education team</Button>
                  </div>
                </div>
                <Pic
                  src="/work/claude/illustrations/hand-abacus.svg"
                  alt="A hand moving the beads of an abacus"
                />
              </div>
            </div>
          </SkeletonPage>
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}

// ── Cards, Prompts, Marginalia & Carousel ────────────────────────────────

const LINKS = [
  ["Claude Code documentation", "Developer doc"],
  ["Claude Code tutorials", "Developer doc"],
  ["How Anthropic teams use Claude Code", "Case study"],
]

const CARDS: Array<DemoStep> = [
  { on: ".stg-o-links .cds-card-link", nth: 0, rest: 700 },
  { on: ".stg-o-links .cds-card-link", nth: 1, rest: 700 },
  { on: ".stg-o-links .cds-card-link", nth: 2, rest: 900 },
  { on: ".stg-o-prompt .cds-btn", rest: 1400 },
  { on: ".stg-o-read .cds-btn", rest: 1000 },
  { on: '.stg-o-deck [aria-label="Next"]', click: true, rest: 600 },
  { on: '.stg-o-deck [aria-label="Next"]', click: true, rest: 600 },
  { on: '.stg-o-deck [aria-label="1 of 3"]', click: true, rest: 700 },
]

export function CardsBento() {
  return (
    <div className="stg-zoom">
      <DemoCursor steps={CARDS} className="stg-bento">
        <Specimen className="stg-span-12 stg-o-links">
          <div className={tile}>
            <div
              className="cds-card-links w-full"
              style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
            >
              {LINKS.map(([title, kind]) => (
                <LinkCard key={title} title={title} kind={kind} />
              ))}
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-span-4 stg-o-prompt">
          <div className={`${tile} !items-stretch`}>
            <label className="cds-prompt w-full">
              <textarea
                defaultValue="Create discussion questions that build on yesterday's lecture about supply chain disruption."
                aria-label="Prompt"
                spellCheck={false}
              />
              <span className="cds-prompt-controls">
                <button
                  type="button"
                  className="cds-btn"
                  data-variant="clay"
                  data-icon="only"
                  {...quiet}
                >
                  <span>Ask Claude</span>
                  <TbArrowUp aria-hidden />
                </button>
              </span>
            </label>
          </div>
        </Specimen>

        <Specimen className="stg-span-4 stg-o-read">
          <div className={tile}>
            <div className="w-[216px] max-w-full">
              <ReadCard label="Customer story">
                How one team plans its work with Claude
              </ReadCard>
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-span-4 stg-o-deck">
          <div className={tile}>
            <div className="w-[216px] max-w-full">
              <Carousel />
            </div>
          </div>
        </Specimen>
      </DemoCursor>
    </div>
  )
}

// ── Tabs, Select, Accordion, Proof & Logo Wall ───────────────────────────

const LOGOS = [
  ["usf", "University of San Francisco"],
  ["lse", "LSE"],
  ["northeastern", "Northeastern University"],
  ["intercom", "Intercom"],
  ["gitlab", "GitLab"],
]

const CONTROLS: Array<DemoStep> = [
  { on: ".stg-o-tabs .cds-tab", text: "Code", click: true },
  { on: ".stg-o-tabs .cds-tab", text: "Research", click: true },
  { on: ".stg-o-tabs .cds-tab", text: "Create", click: true },
  { on: ".stg-o-tabs .cds-tab", text: "Learn", click: true, rest: 500 },
  { on: ".stg-o-select .cds-select", click: "open" },
  { on: ".stg-o-select .cds-menu-item", text: "Code" },
  { on: ".stg-o-select .cds-menu-item", text: "Research", click: true },
  { on: ".stg-o-select .cds-select", click: "open", rest: 500 },
  { on: ".stg-o-select .cds-menu-item", text: "Learn", click: true },
  { on: ".stg-o-accordion .cds-accordion-head", nth: 1, click: "open" },
  { on: ".stg-o-accordion .cds-accordion-body", rest: 1200 },
  { on: ".stg-o-accordion .cds-accordion-head", nth: 0, click: "open" },
  { on: ".stg-o-proof .cds-proof-stat", rest: 1400 },
  { on: ".stg-o-logos .cds-logo-wall", idle: true, rest: 1400 },
]

export function ControlsBento() {
  return (
    <div className="stg-zoom">
      <DemoCursor steps={CONTROLS} className="stg-bento">
        <Specimen className="stg-span-7 stg-o-tabs">
          <div className={tile}>
            <Tabs size="small" />
          </div>
        </Specimen>

        {/* Two rows tall, so its list has room to open. */}
        <Specimen className="stg-span-5 stg-rows-2 stg-o-select">
          <div className={`${tile} !items-start`}>
            <Select />
          </div>
        </Specimen>

        <Specimen className="stg-span-7 stg-rows-2 stg-o-accordion">
          <div className={`${tile} !items-start`}>
            <Accordion />
          </div>
        </Specimen>

        <Specimen className="stg-span-5 stg-o-proof">
          <div className={tile}>
            {/* (A block round it: the card's own width is a share of the
                carousel's row.) */}
            <div className="w-full">
              <div className="cds-proof">
                <ProofLogo logo={["augment-code", "Augment Code", 191, 26]} />
                <div className="cds-proof-body" data-stat>
                  <span className="cds-proof-stat">85%</span>
                  <small>reduction in debugging time using Claude</small>
                </div>
              </div>
            </div>
          </div>
        </Specimen>

        <Specimen className="stg-span-12 stg-o-logos">
          <div className={`${tile} !items-stretch`}>
            <div className="cds-logo-wall w-full">
              <div>
                {LOGOS.map(([file, name]) => (
                  <Pic
                    key={file}
                    src={`/work/claude/logos/${file}.svg`}
                    alt={name}
                    width={279}
                    height={64}
                  />
                ))}
              </div>
            </div>
          </div>
        </Specimen>
      </DemoCursor>
    </div>
  )
}
