import { useNestedScroll } from "@/components/work/nested-scroll"
import { useLayoutEffect, useRef, useState } from "react"
import { TbChevronDown, TbPlus, TbSearch, TbUserPlus } from "react-icons/tb"
import { BROWSER_BAR, BrowserBar } from "@/components/work/browser-bar"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { useDriftStrip, usePicture } from "@/components/work/claude/media"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
import { InternalApp } from "@/components/work/internal/app"
import type { Start } from "@/components/work/internal/app"
import { useIntTheme } from "@/components/work/internal/theme"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"

// /work/internal's figures. A view's figure is the working app started at
// that view, in a browser's window, tried out by a demo cursor. Its notes
// say only what Leo contributed, in his first person, and only what he has
// said of the project or what his file shows: Internal reached out as a
// startup needing designs for its engineers, already had a working product,
// and needed a design polish, so he went straight to high fidelity over a
// few days (Leo, 2026-12-03); and the file's own structure (every part an
// instance of one Button component, each view drawn in dark and in light,
// three alternatives kept beside the views). A draft he has not read yet.

const W = 1248
const H = 689
// The file's MacBook, a picture exported from it with its screen empty and
// cut out of the black the file's frames are on, so it stands on the page
// (public/work/internal/laptop.webp, and at twice the size), and its size.
// The cutting is a script kept outside the repo: a new export needs it
// run again.
const LAPTOP = "/work/internal/laptop.webp"
const DEVICE_W = 1656
const DEVICE_H = 971

/**
 * The app in its figure: laid out at the file's 1248 by 689 and drawn to
 * fit, as the Sticker Tool is in its own (`Stage` in stickers/figures.tsx,
 * which this follows; `.intf-*` in src/internal-app.css). The stylesheet
 * alone sizes it; what is measured here is how far the app is scaled, for
 * what is drawn at its true size inside it (the demo cursor).
 */
function Stage({
  steps,
  start,
  device,
}: {
  steps: Array<DemoStep>
  start: Start
  /** On the file's MacBook, always in its browser (the overview's demo). */
  device?: boolean
}) {
  // Its lists only scroll for a visitor who has clicked in.
  const [nest, setNest] = useState<HTMLElement | null>(null)
  useNestedScroll(nest)
  const prefs = useFigurePrefs()
  const chrome = device || prefs.chrome
  const full = !device && prefs.full
  const theme = useIntTheme()
  const wide = device ? DEVICE_W : W
  const high = device ? DEVICE_H : H + (chrome ? BROWSER_BAR : 0)
  // The MacBook's picture has no address until the page has landed, as
  // the other projects' pictures have none (`usePicture`).
  const { picture, landed, arrived } = usePicture(LAPTOP, LAPTOP)
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState<[number, number] | null>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () =>
      setK(
        el.clientWidth
          ? [
              el.clientWidth / wide,
              el.clientHeight / high || el.clientWidth / wide,
            ]
          : null
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [wide, high])
  const app = (
    <>
      {/* (The address the file's own browser frames show.) */}
      {chrome && <BrowserBar url="secure.internal.io" />}
      <div className="intf-frame" data-figure data-clear-pill>
        <DemoCursor steps={steps}>
          <InternalApp start={start} />
        </DemoCursor>
      </div>
    </>
  )
  return (
    <figure
      ref={setNest}
      className="intf"
      data-device={device || undefined}
      data-chrome={chrome || undefined}
      data-full={full || undefined}
    >
      <div className="intf-fit">
        <div ref={box} className="intf-box" data-theme={theme}>
          <div
            className="intf-scale"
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
            {device ? (
              <>
                <img
                  ref={picture}
                  className="intf-laptop"
                  src={landed ? LAPTOP : undefined}
                  srcSet={
                    landed
                      ? `${LAPTOP} 1656w, /work/internal/laptop-2x.webp 3312w`
                      : undefined
                  }
                  sizes="min(1324px, 100vw - 48px)"
                  data-arrived={arrived || undefined}
                  width={DEVICE_W}
                  height={DEVICE_H}
                  alt=""
                  draggable={false}
                />
                <div className="intf-window">{app}</div>
              </>
            ) : (
              app
            )}
          </div>
        </div>
      </div>
    </figure>
  )
}

// The overview's demo (Leo, 2026-12-03: "lets have a whole demo right
// here, with demo cursor going quickly through workflows, and
// notes/anotations explaining everything I decided"): one round of the
// whole app, a note at each thing decided. It goes through every workflow,
// major and minor (later that day: "the overview demo should essentially
// demo the whole product, showcasing the major (and minor) workflows"):
// into an app, a review opened from Home, the list selected, sorted,
// searched, and narrowed, the board, a lead's page and its three tabs, an
// opportunity followed to its page, the nav's other pages, and a lead added.
const TOUR: Array<DemoStep> = [
  // (Whatever a visitor left open is put back first.)
  { on: "[data-cancel]", click: true, rest: 200 },
  { on: "[data-switch]", click: true, rest: 300 },
  // My Apps, and into an app.
  {
    on: "[data-app='expenses']",
    rest: 500,
    note: {
      kind: "direction",
      title: "Apps as Emoji",
      text: "I gave each app an emoji on a tile, in place of a drawn icon.",
      on: "[data-apps]",
    },
  },
  {
    on: "[data-app='customers']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Panels",
      text: "I set an app’s first page as panels on one grid, each a list of the same two-line items.",
      on: "[data-panel='intercoms']",
    },
  },
  {
    on: "[data-panel='review']",
    idle: true,
    rest: 400,
    note: {
      kind: "direction",
      title: "Dark & Light",
      text: "I designed every view twice, in dark and in light. The two dots above switch this one.",
      on: ".int-bar",
    },
  },
  // The switcher: to another of the team's apps and back, without going
  // by My Apps.
  {
    on: "[data-apps-menu]",
    click: "open",
    rest: 600,
    note: {
      kind: "direction",
      title: "Quick Switch",
      text: "I put the open app’s name in the middle of the bar as a menu, so anyone can jump between their team’s tools without going back to My Apps.",
      on: ".int-menu",
    },
  },
  { on: "[data-switch-to='expenses']", click: true, rest: 700 },
  { on: "[data-apps-menu]", click: "open", rest: 400 },
  { on: "[data-switch-to='customers']", click: true, rest: 500 },
  // Home: a review's Go opens its lead, and back.
  { on: "[data-review='titus']", click: true, rest: 600 },
  { on: "[data-back]", click: true, rest: 300 },
  // Leads: select, sort, search, narrow by status.
  {
    on: "[data-nav='leads']",
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Navigation",
      text: "I let fill and color carry the hierarchy, not lines: the open page is filled, with its emoji in full color, and the others are dimmed.",
      on: ".int-nav",
    },
  },
  {
    on: "[data-row='george']",
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Rows",
      text: "I kept the rows borderless: a row has no box of its own until it is selected, when it fills.",
      on: "[data-row='george']",
    },
  },
  {
    on: "[data-row='donna']",
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Summary",
      text: "I kept the selected lead’s summary beside the list, so a row can be read without leaving it.",
      on: "[data-summary]",
    },
  },
  { on: "[data-sort]", click: true, rest: 450 },
  { on: "[data-sort]", click: true, rest: 300 },
  { on: "[data-search]", type: "parks", rest: 700 },
  { on: "[data-search]", type: "", rest: 200 },
  {
    on: "[data-nav='working']",
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Status",
      text: "I gave each status a tinted pill in a color of its own, and put the statuses in the nav to narrow the list.",
      on: "[data-row='donna'] .int-tag",
    },
  },
  { on: "[data-nav='leads']", click: true, rest: 300 },
  // The board, and into a lead: its tabs, and what can be done to it.
  {
    on: "[data-view='board']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "A Second View",
      text: "I gave the list a second view and kept everything round it where it was, so only the list changes: the same leads as cards, in a column for each status.",
      on: "[data-col='New']",
    },
  },
  { on: "[data-card='april']", click: true, rest: 400 },
  {
    on: "[data-open]",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Continuity",
      text: "I kept a lead’s page in the frame of the list it came from: the nav, the header, and the side column stay where they were.",
      on: "[data-contact]",
    },
  },
  {
    on: "[data-actions] button",
    rest: 500,
    note: {
      kind: "direction",
      title: "Actions",
      text: "I put what can be done to a lead in a panel of its own, beside whichever tab is open.",
      on: "[data-actions]",
    },
  },
  {
    on: "[data-tab='documents']",
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Tabs",
      text: "I set the tabs as the same element as the nav’s items, each with an emoji.",
      on: ".int-tabs",
    },
  },
  { on: "[data-tab='intercom']", click: true, rest: 500 },
  // From a lead's opportunity to the pages the nav names besides Leads.
  // (These are worked out from the file's pages, not drawn in it, so
  // they have no notes: see `Kind` in app.tsx.)
  { on: ".int-side .int-item", click: true, rest: 600 },
  { on: "[data-nav='people']", click: true, rest: 500 },
  { on: "[data-nav='companies']", click: true, rest: 500 },
  // A new lead, then out to My Apps again.
  { on: "[data-nav='leads']", click: true, rest: 300 },
  { on: "[data-view='table']", click: true, rest: 300 },
  {
    on: "[data-new]",
    click: true,
    rest: 400,
    note: {
      kind: "direction",
      title: "One Element",
      text: "I drew the form from the same interactive element as everything else: a field, a select, and a radio are its variants.",
      on: "[data-dialog]",
    },
  },
  { on: "[data-first]", type: "Leslie", rest: 200 },
  { on: "[data-last]", type: "Knope", rest: 200 },
  { on: "[data-radio='no']", click: true, rest: 200 },
  { on: "[data-radio='yes']", click: true, rest: 200 },
  { on: "[data-submit]", click: true, rest: 900 },
  { on: "[data-nav='home']", click: true, rest: 400 },
  { on: "[data-switch]", click: true, rest: 700 },
]

/** The overview's demo: the whole app on the file's MacBook, toured. */
export function OverviewDemo() {
  return <Stage device steps={TOUR} start={{ view: "apps" }} />
}

const VIEWS: Record<string, { start: Start; steps: Array<DemoStep> }> = {
  apps: {
    start: { view: "apps" },
    steps: [
      // (Whatever a visitor left open is put back first.)
      { on: "[data-switch]", click: true, rest: 300 },
      // (No note here: Leo had "Straight to High Fidelity" removed,
      // 2026-12-03. The project's introduction says it.)
      { on: "[data-app='customers']", rest: 700 },
      { on: "[data-app='expenses']", rest: 400 },
      { on: "[data-app='customers']", click: true, rest: 900 },
      { on: "[data-switch]", click: true, rest: 600 },
    ],
  },
  home: {
    start: { view: "home" },
    steps: [
      { on: "[data-nav='home']", click: true, rest: 300 },
      {
        on: "[data-panel='opportunities']",
        idle: true,
        rest: 600,
        note: {
          kind: "direction",
          title: "Panels",
          text: "I set an app’s first page as panels on one grid, each a list of the same two-line items.",
          on: "[data-panel='intercoms']",
        },
      },
      { on: "[data-review='titus']", click: true, rest: 900 },
      { on: "[data-nav='home']", click: true, rest: 500 },
    ],
  },
  leads: {
    start: { view: "leads", layout: "table" },
    steps: [
      { on: "[data-view='table']", click: true, rest: 200 },
      { on: "[data-nav='leads']", click: true, rest: 200 },
      {
        on: "[data-row='george']",
        click: true,
        rest: 700,
        note: {
          kind: "direction",
          title: "Rows",
          text: "I kept the rows borderless: a row has no box of its own until it is selected, when it fills. A version with lines between them is in Explorations.",
          on: "[data-row='george']",
        },
      },
      {
        on: "[data-row='donna']",
        click: true,
        rest: 700,
        note: {
          kind: "direction",
          title: "Summary",
          text: "I kept the selected lead’s summary beside the list, so a row can be read without leaving it.",
          on: "[data-summary]",
        },
      },
      { on: "[data-sort]", click: true, rest: 600 },
      { on: "[data-sort]", click: true, rest: 400 },
      { on: "[data-search]", type: "parks", rest: 900 },
      { on: "[data-search]", type: "", rest: 300 },
      { on: "[data-nav='working']", click: true, rest: 700 },
      { on: "[data-nav='leads']", click: true, rest: 400 },
    ],
  },
  board: {
    start: { view: "leads", layout: "board" },
    steps: [
      { on: "[data-view='board']", click: true, rest: 200 },
      {
        on: "[data-card='titus']",
        click: true,
        rest: 700,
        note: {
          kind: "direction",
          title: "A Second View",
          text: "I gave the list a second view and kept everything round it where it was, so only the list changes: the same leads as cards, in a column for each status.",
          on: "[data-col='New']",
        },
      },
      { on: "[data-card='max']", click: true, rest: 600 },
      { on: "[data-view='table']", click: true, rest: 800 },
      { on: "[data-view='board']", click: true, rest: 500 },
      { on: "[data-card='april']", click: true, rest: 400 },
    ],
  },
  profile: {
    start: { view: "profile", tab: "info" },
    steps: [
      { on: "[data-open]", click: true, rest: 300 },
      { on: "[data-tab='info']", click: true, rest: 300 },
      {
        on: "[data-back]",
        rest: 600,
        note: {
          kind: "direction",
          title: "Continuity",
          text: "I kept a lead’s page in the frame of the list it came from: the nav, the header, and the side column stay where they were.",
          on: ".int-nav",
        },
      },
      {
        on: "[data-contact]",
        idle: true,
        rest: 700,
        note: {
          kind: "direction",
          title: "Label & Value",
          text: "I set every field as a label beside its value, in the same element as a table’s cells.",
          on: "[data-contact]",
        },
      },
      { on: "[data-list]", scroll: 60, rest: 600 },
      { on: "[data-list]", scroll: 0, rest: 300 },
      {
        on: "[data-actions] button",
        rest: 700,
        note: {
          kind: "direction",
          title: "Actions",
          text: "I put what can be done to a lead in a panel of its own, beside whichever tab is open.",
          on: "[data-actions]",
        },
      },
      { on: "[data-back]", click: true, rest: 700 },
      { on: "[data-open]", click: true, rest: 500 },
    ],
  },
  documents: {
    start: { view: "profile", tab: "documents" },
    steps: [
      { on: "[data-open]", click: true, rest: 300 },
      { on: "[data-tab='info']", click: true, rest: 500 },
      {
        on: "[data-tab='documents']",
        click: true,
        rest: 700,
        note: {
          kind: "direction",
          title: "Tabs",
          text: "I set the tabs as the same element as the nav’s items, each with an emoji. A version with a track behind them is in Explorations.",
          on: ".int-tabs",
        },
      },
      { on: "[data-docs] button", rest: 500 },
    ],
  },
  "new-lead": {
    start: { view: "leads", layout: "table", dialog: true },
    steps: [
      { on: "[data-new]", click: true, rest: 500 },
      {
        // (A name of my own, after the file's: its people are named for
        // characters in television comedies.)
        on: "[data-first]",
        type: "Leslie",
        rest: 300,
        note: {
          kind: "direction",
          title: "One Element",
          text: "I drew the form from the same interactive element as everything else: a field, a select, and a radio are its variants.",
          on: "[data-dialog]",
        },
      },
      { on: "[data-last]", type: "Knope", rest: 300 },
      { on: "[data-radio='no']", click: true, rest: 300 },
      { on: "[data-radio='yes']", click: true, rest: 300 },
      { on: "[data-submit]", click: true, rest: 1200 },
    ],
  },
}

/** A view's figure, by its chapter. */
export function ViewFigure({ slug }: { slug: string }) {
  const view = VIEWS[slug]
  return <Stage steps={view.steps} start={view.start} />
}

// The ramps on the file's page "Views, New Colors", as it names them, five
// to a theme, twelve steps each. (They are Radix Colors' scales: not Leo's,
// so the page only says which step he used for what.)
const RAMPS: Record<"dark" | "light", Array<[name: string, steps: string]>> = {
  dark: [
    [
      "slate",
      "111113 18191b 212225 272a2d 2e3135 363a3f 43484e 5a6169 696e77 777b84 afb3ba edeef0",
    ],
    [
      "violet",
      "14121f 1b1525 291f44 33255b 3c2e69 473876 56468b 6958ad 6e56cf 7d66d9 baa7ff e2ddfe",
    ],
    [
      "green",
      "0e1512 131b17 132d21 123b29 184933 20573e 28684a 2f7c57 30a46c 33b074 3dd68c b1f1cb",
    ],
    [
      "red",
      "191111 201314 3b1219 500f1c 611623 72232d 8c333a b54548 e5484d ec5d5e ff9592 ffd1d9",
    ],
    [
      "blue",
      "0d1520 111927 0d2847 003362 004074 104d87 205d9e 2870bd 0090ff 3b9eff 70b8ff c2e6ff",
    ],
  ],
  light: [
    [
      "slate",
      "fcfcfd f9f9fb f0f0f3 e8e8ec e0e1e6 d9d9e0 cdced6 b9bbc6 8b8d98 80838d 60646c 1c2024",
    ],
    [
      "violet",
      "fdfcfe faf8ff f4f0fe ebe4ff e1d9ff d4cafe c2b5f5 aa99ec 6e56cf 654dc4 6550b9 2f265f",
    ],
    [
      "grass",
      "fbfefb f5fbf5 e9f6e9 daf1db c9e8ca b2ddb5 94ce9a 65ba74 46a758 3e9b4f 2a7e3b 203c25",
    ],
    [
      "red",
      "fffcfc fff7f7 feebec ffdbdc ffcdce fdbdbe f4a9aa eb8e90 e5484d dc3e42 ce2c31 641723",
    ],
    [
      "blue",
      "fbfdff f4faff e6f4fe d5efff c2e5ff acd8fc 8ec8f6 5eb1ef 0090ff 0588f0 0d74ce 113264",
    ],
  ],
}

function Colors() {
  const theme = useIntTheme()
  return (
    <div className="int ints" data-theme={theme}>
      <div className="ints-ramp" aria-hidden>
        <span />
        {Array.from({ length: 12 }, (_, i) => (
          <b key={i}>{i + 1}</b>
        ))}
      </div>
      {RAMPS[theme].map(([name, steps]) => (
        <div key={name} className="ints-ramp">
          <span>{name}</span>
          {steps.split(" ").map((hex, i) => (
            <i
              key={i}
              style={{ background: `#${hex}` }}
              title={`${name} ${i + 1}: #${hex}`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function Type() {
  const theme = useIntTheme()
  return (
    <div className="int ints" data-theme={theme}>
      <div className="ints-type">
        <span style={{ font: "400 20px/28px var(--font-sans)" }}>
          Related Opportunities
        </span>
        <span>Large, 20 / 28</span>
        <span style={{ font: "500 20px/28px var(--font-sans)" }}>
          Related Opportunities
        </span>
        <span>Large Medium, 20 / 28</span>
        <span>Department of Parks and Recreation</span>
        <span>Regular, 14 / 20</span>
        <span style={{ fontWeight: 500 }}>
          Department of Parks and Recreation
        </span>
        <span>Regular Medium, 14 / 20</span>
      </div>
    </div>
  )
}

function Buttons() {
  const theme = useIntTheme()
  return (
    <div className="int ints" data-theme={theme}>
      <div className="ints-row">
        <span className="int-b">
          <TbUserPlus />
          <span>Share</span>
        </span>
        <span className="int-b int-2" data-drop>
          <span>Customers</span>
          <TbChevronDown />
        </span>
        <span className="int-b" data-fill="accent">
          <TbPlus />
          <span>New lead</span>
        </span>
        <span className="int-b int-search" data-fill="field">
          <TbSearch />
          <span className="int-2">Search…</span>
        </span>
        <span className="int-b" data-fill="go">
          Go →
        </span>
      </div>
      <div className="ints-row">
        <span className="int-b" data-fill="nav" style={{ width: 140 }}>
          <img
            className="int-e"
            src="/work/internal/emoji/direct-hit.svg"
            width={24}
            height={24}
            alt=""
          />
          <span>Leads</span>
        </span>
        <span className="int-b" data-fill="tab" style={{ paddingRight: 12 }}>
          <img
            className="int-e"
            src="/work/internal/emoji/waving-hand.svg"
            width={24}
            height={24}
            alt=""
          />
          <span>Basic info</span>
        </span>
        <span className="int-b int-2">Last Activity</span>
        <span className="int-b">April Ludgate</span>
        <span className="int-tag" data-status="New">
          New
        </span>
        <span className="int-tag" data-status="Working">
          Working
        </span>
        <span className="int-tag" data-status="Follow-up">
          Follow-up
        </span>
      </div>
    </div>
  )
}

// The file's emoji, which are Twemoji (Twitter's open source set; the
// note of their source is beside the files), named as the file names them.
const EMOJI = [
  ["banknote", "Banknote with dollar sign"],
  ["airplane", "Airplane"],
  ["file-folder", "File folder"],
  ["rv", "Recreational vehicle"],
  ["house", "House building"],
  ["direct-hit", "Direct hit"],
  ["man", "Man"],
  ["department-store", "Department store"],
  ["rocket", "Rocket"],
  ["waving-hand", "Waving hand"],
  ["page", "Page facing up"],
  ["speech-bubble", "Left speech bubble"],
]

function EmojiSet() {
  const theme = useIntTheme()
  return (
    <div className="int ints" data-theme={theme}>
      <div className="ints-row">
        {EMOJI.map(([file, name]) => (
          <span key={file} className="ints-emoji" title={name}>
            <img
              src={`/work/internal/emoji/${file}.svg`}
              width={36}
              height={36}
              alt={name}
              draggable={false}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

const SYSTEM: Record<string, () => React.ReactNode> = {
  colors: Colors,
  type: Type,
  element: Buttons,
  emoji: EmojiSet,
}

/** A System chapter's figure. */
export function SystemFigure({ slug }: { slug: string }) {
  const Figure = SYSTEM[slug]
  return <Figure />
}

// The three frames the file keeps beside the views, named as it names
// them, as pictures exported from it (public/work/internal/screens/).
const ALTS = [
  {
    file: "alt-color",
    name: "Alt Color Test",
    text: "The Leads table on a bluer ground, its tags in solid color.",
  },
  {
    file: "row-separators",
    name: "With Row Separators",
    text: "The Leads table in light, with a line between its rows.",
  },
  {
    file: "better-tabs",
    name: "Profile, Better Tabs Alt 1",
    text: "The profile’s tabs on a track, the open one raised.",
  },
]

export function Explorations() {
  // A press on a frame opens it large, as the other projects' frames do.
  const [open, setOpen] = useState<number | null>(null)
  // (The row drifts, as every row of pictures does: `useDriftStrip`.)
  const { strip } = useDriftStrip(ALTS)
  const shots: Array<Shot> = ALTS.map((alt) => ({
    src: `/work/internal/screens/${alt.file}.webp`,
    width: W,
    height: H,
    alt: `${alt.name}: ${alt.text}`,
    label: alt.name,
    text: alt.text,
    most: W,
  }))
  return (
    <div>
      <ul
        tabIndex={0}
        aria-label="Explorations"
        ref={strip}
        className="stkr bleed scrollbar-hide"
      >
        {ALTS.map((alt, i) => (
          <li key={alt.file}>
            <figure>
              <button
                type="button"
                aria-label={`Open large: ${alt.name}`}
                onClick={() => setOpen(i)}
              >
                <img
                  src={`/work/internal/screens/${alt.file}.webp`}
                  width={W}
                  height={H}
                  loading="lazy"
                  alt={`${alt.name}: ${alt.text}`}
                />
              </button>
              <figcaption>
                <b>{alt.name}</b>
                {alt.text}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox shots={shots} at={open} go={setOpen} />
    </div>
  )
}
