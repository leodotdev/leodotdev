import { useLayoutEffect, useRef, useState } from "react"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
import { GoldskyApp } from "@/components/work/goldsky/app"
import type { Start } from "@/components/work/goldsky/app"
import { useGsTheme } from "@/components/work/goldsky/theme"
import { Lightbox } from "@/components/work/stickers/lightbox"

// /work/goldsky's figures: the working explorer in a browser's window,
// tried out by a demo cursor. Its notes say only what Leo contributed, in
// his first person, and only what his README for the exercise says of it
// (March 2024): Explore first in the navigation, ahead of the marketing
// pages; the field focused as the page opens; recent and suggested
// addresses with the network's numbers in its dropdown; the metric card the
// one component he made, the rest a community Radix Themes library; an
// address's page gathered and ordered for scanning, with a steady vertical
// rhythm and an F-shaped reading path; real data, not placeholder text;
// and a flow for a newcomer to crypto, which he says he is. Written afresh,
// not in his words. A draft he has not read yet.

const W = 1440
const APP = 807

function Stage({
  steps,
  start,
  chromed,
}: {
  steps: Array<DemoStep>
  start: Start
  /** Always in its browser (the overview's demo). */
  chromed?: boolean
}) {
  const prefs = useFigurePrefs()
  const theme = useGsTheme()
  const chrome = chromed || prefs.chrome
  const full = !chromed && prefs.full
  const high = APP + (chrome ? 52 : 0)
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState<[number, number] | null>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () =>
      setK(
        el.clientWidth
          ? [el.clientWidth / W, el.clientHeight / high || el.clientWidth / W]
          : null
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [high])
  return (
    <figure
      className="psf gsf"
      data-full={full || undefined}
      style={{ "--psf-app": high } as React.CSSProperties}
    >
      <div className="psf-fit">
        <div ref={box} className="psf-box" data-theme={theme}>
          <div
            className="psf-scale"
            style={
              k === null
                ? undefined
                : ({
                    scale: `${k[0]} ${k[1]}`,
                    "--cds-unscale": 1 / k[0],
                    "--cds-hair": `${1 / k[0]}px`,
                  } as React.CSSProperties)
            }
          >
            <div
              className="psf-frame"
              data-figure
              data-clear-pill
              style={{ "--gs-h": `${high}px` } as React.CSSProperties}
            >
              <DemoCursor steps={steps}>
                <GoldskyApp start={start} theme={theme} chrome={chrome} />
              </DemoCursor>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

const FIELD = "[data-gs-field]"
const HOME: DemoStep = { on: "[data-gs-explore]", click: true, rest: 400 }

// The notes, each a thing Leo decided (see above).
const NOTES = {
  first: {
    kind: "direction",
    title: "Explore First",
    text: "I put Explore at the front of the site’s navigation, ahead of the marketing pages, so anyone can try Goldsky’s data before reading about it.",
    on: "[data-gs-explore]",
  },
  focused: {
    kind: "direction",
    title: "Ready to Type",
    text: "The field is focused the moment the page opens, so a search starts with the first keystroke.",
    on: FIELD,
  },
  before: {
    kind: "direction",
    title: "Useful Before Typing",
    text: "Before anything is typed, the dropdown already has something to give: recent and suggested addresses, and a few live numbers from the network.",
    on: "[data-gs-drop]",
  },
  metric: {
    kind: "direction",
    title: "Metric Card",
    text: "The metric card is the one component I built for this. The rest came from a community library of Radix Themes, which let me spend the hours on the views.",
    on: "[data-gs-metric='ETH Price']",
  },
  partial: {
    kind: "direction",
    title: "Partial Results",
    text: "As you type, what matches comes up with the match highlighted, and a clear match already shows its numbers.",
    on: "[data-gs-drop]",
  },
  page: {
    kind: "direction",
    title: "An Address, Organized",
    text: "I gathered what an address’s page could hold, from its picture and affiliations to its value, tokens, and transactions, and put it in an order made for scanning.",
    on: "[data-gs-page] .gs-profile",
  },
  rhythm: {
    kind: "direction",
    title: "Scannable",
    text: "A steady vertical rhythm and an F-shaped reading path, so a page this dense still reads easily from top to bottom.",
    on: "[data-gs-tokens]",
  },
  real: {
    kind: "direction",
    title: "Real Data",
    text: "I used real data in place of placeholder text, so the tables read the way they actually would.",
    on: "[data-gs-txns] tbody",
  },
  newcomer: {
    kind: "direction",
    title: "For Newcomers",
    text: "I’m not crypto-native myself, so I designed for someone like me: plain labels, and one clear path from a search to an address.",
    on: "[data-gs-page] .gs-tabs",
  },
} as const satisfies Record<string, DemoStep["note"]>

// The overview's demo: a round of the whole explorer.
const TOUR: Array<DemoStep> = [
  HOME,
  { on: "[data-gs-explore]", rest: 700, note: NOTES.first },
  { on: FIELD, idle: true, rest: 600, note: NOTES.focused },
  { on: "[data-gs-item='vitalik.eth']", rest: 600, note: NOTES.before },
  { on: "[data-gs-metric='ETH Price']", rest: 600, note: NOTES.metric },
  { on: "[data-gs-list='Best']", click: true, rest: 800 },
  { on: "[data-gs-list='Top']", click: true, rest: 700 },
  { on: "[data-gs-list='Rising']", click: true, rest: 700 },
  { on: "[data-gs-list='Recent']", click: true, rest: 500 },
  { on: FIELD, type: "vit", rest: 900, note: NOTES.partial },
  {
    on: "[data-gs-item='vitalik.eth']",
    click: true,
    rest: 900,
    note: NOTES.page,
  },
  { on: "[data-gs-scroll]", scroll: 45, rest: 600, note: NOTES.rhythm },
  { on: "[data-gs-scroll]", scroll: 100, rest: 600, note: NOTES.real },
  { on: "[data-gs-scroll]", scroll: 0, rest: 400 },
  {
    on: "[data-gs-tab='Portfolio']",
    click: true,
    rest: 800,
    note: NOTES.newcomer,
  },
  { on: "[data-gs-tab='Activity']", click: true, rest: 800 },
  { on: "[data-gs-tab='Overview']", click: true, rest: 600 },
  { on: "[data-gs-copy]", click: true, rest: 900 },
  { on: FIELD, type: "0x0000", rest: 1100 },
  { on: "[data-gs-explore]", click: true, rest: 900 },
]

/** The overview's demo: the whole explorer, toured. */
export function OverviewDemo() {
  return <Stage chromed steps={TOUR} start={{ open: true }} />
}

const STATES: Record<string, { start: Start; steps: Array<DemoStep> }> = {
  explore: {
    start: { open: true },
    steps: [
      HOME,
      { on: FIELD, idle: true, rest: 700, note: NOTES.focused },
      { on: "[data-gs-item='vitalik.eth']", rest: 700, note: NOTES.before },
      { on: "[data-gs-metric='Market Cap']", rest: 700, note: NOTES.metric },
      { on: "[data-gs-list='Best']", click: true, rest: 900 },
      { on: "[data-gs-list='Rising']", click: true, rest: 900 },
      { on: "[data-gs-list='Recent']", click: true, rest: 700 },
      { on: "[data-gs-remove='Robinhood']", rest: 900 },
    ],
  },
  partial: {
    start: { open: true, query: "vit" },
    steps: [
      HOME,
      { on: FIELD, type: "vit", rest: 900, note: NOTES.partial },
      { on: FIELD, type: "0x", rest: 1100 },
      { on: FIELD, type: "uniswap", rest: 1100 },
      { on: FIELD, type: "vitalik", rest: 1200 },
    ],
  },
  address: {
    start: { view: "address" },
    steps: [
      { on: "[data-gs-tab='Overview']", click: true, rest: 300 },
      {
        on: "[data-gs-page] .gs-profile",
        idle: true,
        rest: 700,
        note: NOTES.page,
      },
      { on: "[data-gs-scroll]", scroll: 45, rest: 700, note: NOTES.rhythm },
      { on: "[data-gs-tokens] [data-gs-mini]", type: "eth", rest: 1000 },
      { on: "[data-gs-tokens] [data-gs-mini]", type: "", rest: 400 },
      { on: "[data-gs-scroll]", scroll: 100, rest: 700, note: NOTES.real },
      { on: "[data-gs-scroll]", scroll: 0, rest: 400 },
      {
        on: "[data-gs-tab='Portfolio']",
        click: true,
        rest: 800,
        note: NOTES.newcomer,
      },
      { on: "[data-gs-tab='Activity']", click: true, rest: 900 },
      { on: "[data-gs-tab='Overview']", click: true, rest: 600 },
    ],
  },
}

/** A Views chapter's figure, by its slug. */
export function ViewFigure({ slug }: { slug: string }) {
  const state = STATES[slug]
  return <Stage steps={state.steps} start={state.start} />
}

// Leo's board for the exercise: his notes, and wireframes of the idle,
// focus, and partial results states and an address's page, from the PDF
// he sent with the file (rendered from it, public/work/goldsky/research/).
const BOARD = {
  src: "/work/goldsky/research/wireframes-2x.webp",
  width: 5120,
  height: 3680,
  alt: "Leo’s board: notes on where an explorer belongs and what it is like elsewhere, then wireframes of the idle, focus, and partial results states, and an address’s page.",
  label: "Notes & Wireframes",
  text: "From the research for the exercise.",
  most: 2560,
}

/** The Research tab: the board, one picture, which opens large. */
export function Research() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <figure className="m-0">
      <button
        type="button"
        className="gsr"
        aria-label="Open the board large"
        onClick={() => setOpen(0)}
      >
        <img
          src="/work/goldsky/research/wireframes.webp"
          srcSet="/work/goldsky/research/wireframes.webp 2560w, /work/goldsky/research/wireframes-2x.webp 5120w"
          sizes="min(1280px, 100vw - 48px)"
          width={2560}
          height={1840}
          loading="lazy"
          alt={BOARD.alt}
          draggable={false}
        />
      </button>
      <Lightbox shots={[BOARD]} at={open} go={setOpen} />
    </figure>
  )
}
