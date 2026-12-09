import { TbArrowUp, TbChartDots3, TbDatabase, TbStack2 } from "react-icons/tb"
import { Resizable } from "@/components/work/claude/resizable"
import {
  SkeletonCopy,
  SkeletonFeatures,
  SkeletonHeader,
  SkeletonPrefooter,
  SkeletonHero,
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
import { Footer, Header } from "@/components/work/claude/pages/headers"
import { SiteNavigation } from "@/components/work/claude/pages/navigation"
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
// window, below, and since later that day so are the other two, each with
// its components for real among skeleton sections ("show controls proof
// and media in examples and cards and prompts, with skeletons etc", "like
// heroes and headers"; they were bento boxes for a few hours). A tile is one of the docs' own
// components (pages/*.tsx), alone, where the docs show it in a skeleton of
// its page; one demo cursor goes from tile to tile, as on the molecules.
// The artifact viewer, the video card, and the videos are too large for a
// tile and are left to the docs. Laid out by `.stg-bento` in src/stage.css.

const quiet = { "data-wave-hover": "off", "data-wave-manual": true } as const

// ── Navigation & Footer ──────────────────────────────────────────────────

// The site's header and footer on one page in a browser's window, as the
// other organisms' segments are (Leo, 2026-12-09: "nav & footer should be
// in examples with skeletons like heroes & headers"; for a few hours they
// were a bento of three tiles, and before that two parts picked by name):
// the real header at the top, its menus opening over a skeleton of a
// page, and the real footer, with its prompt input, at the page's end.
// The footer is Dark 3 whatever the pick, as on the site. The Stage
// scrolls down the page as the demo cursor gets to the footer.

const footerLink = ".stg-n-footer .cds-footer-block a"

const NAV: Array<DemoStep> = [
  { on: ".cds-nav-link", text: "Meet Claude", rest: 600 },
  { on: ".cds-nav .cds-menu-item", text: "Claude Code" },
  { on: ".cds-nav-link", text: "Platform", rest: 600 },
  { on: ".cds-nav .cds-menu-item", text: "Developer docs" },
  { on: ".cds-nav-link", text: "Solutions", rest: 600 },
  { on: ".cds-nav .cds-menu-item", text: "Coding" },
  { on: ".cds-nav-sub a", rest: 500 },
  { on: ".stg-n-footer .cds-chip", text: "Write", click: true, rest: 500 },
  { on: ".stg-n-footer .cds-menu-item", nth: 0 },
  { on: ".stg-n-footer .cds-menu-item", nth: 1, click: true, rest: 700 },
  { on: ".stg-n-footer .cds-input .cds-btn", click: true },
  { on: footerLink, text: "Claude Code", rest: 600 },
  { on: footerLink, text: "Customer stories", rest: 600 },
  { on: ".stg-n-footer .cds-footer-social a", nth: 1, rest: 700 },
]

export function NavPage() {
  return (
    <Specimen figure>
      <DemoCursor steps={NAV}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          sizes={[["Desktop"], ["Tablet", 719], ["Mobile", 560]]}
          className="min-h-[840px]"
        >
          <SiteNavigation>
            <SkeletonPage
              nav={false}
              rest={
                <>
                  <SkeletonLogos />
                  <SkeletonCopy />
                  <SkeletonFeatures />
                  <SkeletonPrefooter />
                </>
              }
            >
              <SkeletonHero />
            </SkeletonPage>
            <div className="cds stg-n-footer" data-theme="dark-3">
              <Footer />
            </div>
          </SiteNavigation>
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}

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

const LEAD = (
  <div className="cds-hero-copy">
    <p className="cds-hero-lead m-0">
      Claude helps universities maintain academic integrity while incorporating
      AI tools in education, with Anthropic’s commitment to safety.
    </p>
    <Button size="large">Speak with our Education team</Button>
  </div>
)

const ABACUS = (
  <Pic
    src="/work/claude/illustrations/hand-abacus.svg"
    alt="A hand moving the beads of an abacus"
  />
)

// The system's three page heroes, as the docs build them (pages/heroes.tsx)
// from the file's Page Heroes boards: a part of the segment each, named at
// the Stage's top left, which the demo cursor goes up and presses when it
// is done with one (Leo, 2026-12-09: "show different heroes").
const HEROES = {
  columns: (
    <div className="cds-hero">
      <div className="cds-hero-columns">
        <div className="cds-hero-copy">
          <h3>Navigating AI in education together</h3>
          {LEAD}
        </div>
        {ABACUS}
      </div>
    </div>
  ),
  stagger: (
    <div className="cds-hero cds-hero-stagger">
      <h3>
        <span>Navigating AI in</span>
        <span>education together</span>
      </h3>
      <div>
        {ABACUS}
        {LEAD}
      </div>
    </div>
  ),
  center: (
    <div className="cds-hero">
      <div className="cds-hero-center">
        <h3>Navigating AI in education together</h3>
        <div className="cds-hero-copy !items-center">{LEAD.props.children}</div>
        {ABACUS}
      </div>
    </div>
  ),
}

// (The first walks on down the page, to the section's header and its
// features; the other two keep to the hero.)
const HERO_ONLY = OPENERS.slice(0, 2)

export const HeroColumns = () => <Openers hero="columns" steps={OPENERS} />
export const HeroStagger = () => <Openers hero="stagger" steps={HERO_ONLY} />
export const HeroCenter = () => <Openers hero="center" steps={HERO_ONLY} />

function Openers({
  hero,
  steps,
}: {
  hero: keyof typeof HEROES
  steps: Array<DemoStep>
}) {
  return (
    <Specimen figure>
      {/* No padding: the page fills the figure. */}
      <DemoCursor steps={steps}>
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
            {HEROES[hero]}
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

export function CardsPage() {
  return (
    <Specimen figure>
      <DemoCursor steps={CARDS}>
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
                <SkeletonHeader line />
                <div className="cds-skel-slot stg-o-links">
                  <div
                    className="cds-card-links w-full"
                    style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
                  >
                    {LINKS.map(([title, kind]) => (
                      <LinkCard key={title} title={title} kind={kind} />
                    ))}
                  </div>
                </div>
                <SkeletonHeader />
                <div className="cds-skel-slot stg-o-prompt mx-auto w-full max-w-[640px]">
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
                <SkeletonCopy />
                <div className="cds-skel-slot flex flex-wrap items-start justify-center gap-10">
                  <div className="stg-o-read">
                    <div className="w-[216px] max-w-full">
                      <ReadCard label="Customer story">
                        How one team plans its work with Claude
                      </ReadCard>
                    </div>
                  </div>
                  <div className="stg-o-deck">
                    <div className="w-[216px] max-w-full">
                      <Carousel />
                    </div>
                  </div>
                </div>
                <SkeletonPrefooter />
              </>
            }
          >
            <SkeletonHero />
          </SkeletonPage>
        </Resizable>
      </DemoCursor>
    </Specimen>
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

export function ControlsPage() {
  return (
    <Specimen figure>
      <DemoCursor steps={CONTROLS}>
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
                <div className="cds-skel-slot stg-o-tabs flex justify-center">
                  <Tabs />
                </div>
                <SkeletonImage />
                <SkeletonHeader line />
                <div className="cds-skel-slot stg-o-select flex min-h-[320px] justify-center">
                  <Select />
                </div>
                <SkeletonHeader line />
                <div className="cds-skel-slot stg-o-accordion">
                  <Accordion />
                </div>
                <div className="cds-skel-slot stg-o-proof mx-auto w-full max-w-[420px]">
                  {/* (A block round it: the card's own width is a share of the
                carousel's row.) */}
                  <div className="w-full">
                    <div className="cds-proof">
                      <ProofLogo
                        logo={["augment-code", "Augment Code", 191, 26]}
                      />
                      <div className="cds-proof-body" data-stat>
                        <span className="cds-proof-stat">85%</span>
                        <small>reduction in debugging time using Claude</small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="cds-skel-slot stg-o-logos">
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
                <SkeletonPrefooter />
              </>
            }
          >
            <SkeletonHero />
          </SkeletonPage>
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}
