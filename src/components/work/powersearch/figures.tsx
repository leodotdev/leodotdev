import { useLayoutEffect, useRef, useState } from "react"
import { BrowserBar } from "@/components/work/browser-bar"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
import { PowerSearch } from "@/components/work/powersearch/search"
import type { Look, Start } from "@/components/work/powersearch/search"

// /work/powersearch's figures: the working PowerSearch in a browser's
// window, tried out by a demo cursor. They have no notes: Leo designed it as
// one of a team of internal designers and has named no part of it as his
// own, and a note says only what he contributed (see CLAUDE.md).

const W = 1280

/**
 * PowerSearch in its figure, laid out 1280 wide, as the file's frames are,
 * and as tall as the figure needs (`app`), drawn to fit (`.psf-*` in
 * src/powersearch.css, after Internal.io's). What is measured here is only
 * how far it is scaled, for the demo cursor, which is drawn at its true
 * size inside it.
 */
function Stage({
  steps,
  start,
  app,
  chromed,
  look,
}: {
  steps: Array<DemoStep>
  start: Start
  look?: Look
  /** The app's height, under the browser's bar. */
  app: number
  /** Always in its browser (the overview's demo). */
  chromed?: boolean
}) {
  const prefs = useFigurePrefs()
  const chrome = chromed || prefs.chrome
  const full = !chromed && prefs.full
  const high = app + (chrome ? 52 : 0)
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
      className="psf"
      data-chrome={chrome || undefined}
      data-full={full || undefined}
      style={{ "--psf-app": app } as React.CSSProperties}
    >
      <div className="psf-fit">
        <div ref={box} className="psf-box">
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
            {/* (An internal tool: no address in the bar, as the Sticker
                Tool's has none.) */}
            {chrome && <BrowserBar url="PowerSearch" />}
            <div
              className="psf-frame"
              data-figure
              data-clear-pill
              style={{ "--ps-h": `${app}px` } as React.CSSProperties}
            >
              <DemoCursor steps={steps}>
                <PowerSearch start={start} look={look} />
              </DemoCursor>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

// What every round starts with: whatever a visitor (or the last round) left
// in the field is cleared, and the typeahead closed.
const RESET: Array<DemoStep> = [
  { on: "[data-ps-clear]", click: true, rest: 200 },
  { on: "[data-ps-esc]", click: true, rest: 300 },
]

const item = (key: string) => `[data-ps-item='${key}']`
const FIELD = "[data-ps-field]"

// The overview's demo: one round of the whole search. Focus, a keystroke
// and its loading, a person found by four letters and made a token, a field
// and its value, a field that takes several people (a comma, then a space),
// and a recent search chosen whole.
const TOUR: Array<DemoStep> = [
  ...RESET,
  { on: FIELD, click: true, rest: 1300 },
  { on: FIELD, type: "C", rest: 1100 },
  { on: FIELD, type: "Cath", rest: 900 },
  { on: item("who:catherine-the-great"), click: true, rest: 1300 },
  { on: FIELD, type: "Pri", rest: 800 },
  { on: item("field:priority"), click: true, rest: 900 },
  { on: item("option:High"), click: true, rest: 1600 },
  { on: "[data-ps-results] li", idle: true, rest: 600 },
  { on: "[data-ps-clear]", click: true, rest: 600 },
  { on: FIELD, type: "Ow", rest: 700 },
  { on: item("field:owner"), click: true, rest: 1000 },
  { on: FIELD, type: "Cath", rest: 700 },
  { on: item("who:catherine-the-great"), click: true, rest: 900 },
  { on: FIELD, type: ",", rest: 600 },
  { on: FIELD, type: "Ad", rest: 800 },
  { on: item("who:adam-savage"), click: true, rest: 700 },
  { on: FIELD, type: " ", rest: 1600 },
  { on: "[data-ps-token]", rest: 900 },
  { on: "[data-ps-clear]", click: true, rest: 500 },
  { on: FIELD, type: "crit", rest: 900 },
  { on: item("recent:priority:Critical"), click: true, rest: 1600 },
  { on: "[data-ps-save]", click: true, rest: 1200 },
  { on: "[data-ps-esc]", click: true, rest: 1200 },
]

/** The overview's demo: the whole search, toured. */
export function OverviewDemo() {
  return <Stage chromed app={748} steps={TOUR} start={{}} />
}

const owner = (ids: Array<string>, open: boolean): Start["tokens"] => [
  {
    kind: "field",
    field: "owner",
    values: ids.map((id) => ({ kind: "person", id })),
    open,
  },
]

// Each chapter of the Typeahead tab: PowerSearch started at one of the
// file's spec frames, and a few steps that act it out.
const STATES: Record<
  string,
  { start: Start; steps: Array<DemoStep>; look?: Look }
> = {
  field: {
    start: {},
    steps: [
      ...RESET,
      { on: FIELD, idle: true, at: [0.4, 0.5], rest: 1400 },
      { on: FIELD, click: true, rest: 1600 },
      { on: "[data-ps-esc]", click: true, rest: 1400 },
    ],
  },
  resting: {
    start: { open: true },
    steps: [
      { on: "[data-ps-clear]", click: true, rest: 200 },
      { on: FIELD, click: true, rest: 600 },
      { on: item("who:kimmy-schmidt"), rest: 700 },
      { on: item("who:inigo-montoya"), rest: 700 },
      { on: item("tag:git"), rest: 700 },
      { on: item("fieldname:owner"), rest: 700 },
      { on: item("more:tags"), click: true, rest: 1400 },
      { on: "[data-ps-esc]", click: true, rest: 500 },
    ],
  },
  loading: {
    start: { open: true, draft: "C" },
    steps: [
      { on: FIELD, type: "C", rest: 1500 },
      { on: FIELD, type: "Ca", rest: 1500 },
    ],
  },
  loaded: {
    start: { open: true, draft: "Cat" },
    steps: [
      { on: FIELD, type: "Cat", rest: 900 },
      { on: item("who:catherine-the-great"), rest: 700 },
      { on: item("who:george-catstanza"), rest: 700 },
      { on: item("tag:catch ’em all"), rest: 700 },
      { on: item("field:category"), rest: 700 },
      { on: item("recent:owner:Catherine the Great"), rest: 1000 },
    ],
  },
  operator: {
    start: { open: true, draft: "Ow" },
    steps: [
      { on: "[data-ps-clear]", click: true, rest: 200 },
      { on: FIELD, type: "Ow", rest: 800 },
      { on: item("field:owner"), click: true, rest: 1200 },
      { on: item("who:michael-scott"), rest: 800 },
      { on: FIELD, type: "Cath", rest: 900 },
      { on: item("who:catherine-the-great"), click: true, rest: 1600 },
      { on: "[data-ps-esc]", click: true, rest: 400 },
    ],
  },
  another: {
    start: { open: true, tokens: owner(["catherine-the-great"], true) },
    steps: [
      { on: FIELD, type: ",", rest: 900 },
      { on: FIELD, type: "Ad", rest: 900 },
      { on: item("who:adam-savage"), click: true, rest: 1200 },
      { on: FIELD, type: " ", rest: 1400 },
      // (Back to one open value for the next round.)
      { on: "[data-ps-clear]", click: true, rest: 200 },
      { on: FIELD, type: "Ow", rest: 300 },
      { on: item("field:owner"), click: true, rest: 300 },
      { on: FIELD, type: "Cath", rest: 300 },
      { on: item("who:catherine-the-great"), click: true, rest: 900 },
    ],
  },
  navigation: {
    start: {
      open: true,
      tokens: owner(["catherine-the-great"], true),
      draft: "Ad",
      active: [0, 1],
    },
    steps: [
      { on: FIELD, type: "Ad", rest: 900 },
      { on: item("who:adam-savage"), rest: 600 },
      { on: item("who:adam-scott"), rest: 600 },
      { on: item("who:adam-vinatieri"), rest: 600 },
      { on: item("who:adele-adkins"), rest: 900 },
    ],
  },
  geodesic: {
    look: "geodesic",
    start: { open: true, draft: "C" },
    steps: [
      { on: "[data-ps-clear]", click: true, rest: 200 },
      { on: FIELD, type: "C", rest: 1200 },
      { on: "[data-plain]", rest: 700 },
      { on: item("who:catherine-the-great"), rest: 700 },
      { on: item("tag:contracts"), rest: 700 },
      { on: FIELD, type: "Cat", rest: 1200 },
      { on: item("who:catherine-the-great"), click: true, rest: 1400 },
      { on: FIELD, type: "react", rest: 900 },
      { on: "[data-plain]", click: true, rest: 1600 },
    ],
  },
  tokenized: {
    start: {
      open: true,
      tokens: owner(["catherine-the-great", "adam-savage"], false),
    },
    steps: [
      { on: "[data-ps-token]", rest: 1200 },
      { on: "[data-ps-results] li", idle: true, rest: 900 },
      { on: "[data-ps-clear]", click: true, rest: 900 },
      { on: FIELD, type: "Ow", rest: 300 },
      { on: item("field:owner"), click: true, rest: 300 },
      { on: FIELD, type: "Cath", rest: 300 },
      { on: item("who:catherine-the-great"), click: true, rest: 300 },
      { on: FIELD, type: ",", rest: 200 },
      { on: FIELD, type: "Ad", rest: 300 },
      { on: item("who:adam-savage"), click: true, rest: 300 },
      { on: FIELD, type: " ", rest: 1200 },
    ],
  },
}

/** A chapter's figure, by its slug. */
export function StateFigure({ slug }: { slug: string }) {
  const state = STATES[slug]
  return (
    <Stage
      app={480}
      steps={state.steps}
      start={state.start}
      look={state.look}
    />
  )
}
