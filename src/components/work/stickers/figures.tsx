import { useLayoutEffect, useRef, useState } from "react"
import { StickerTool } from "@/components/work/stickers/tool"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import type { Start } from "@/components/work/stickers/tool"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// /work/stickers' Design tab: the file's last round, a figure to a chapter,
// each the same working tool started where its chapter is. A figure's demo
// cursor tries the tool and tells its story. A note says one of three
// things, and only what the project's own files say: a proposal from the
// presentation (blue), a problem the presentation's audit of the old tool
// found (green), or one of the notes written beside the frames in the
// Figma file (red), in its own words.

const W = 1366
const H = 768

/**
 * The tool in its figure: laid out at the file's 1366 by 768 and drawn to
 * fit (`.stkf-*` in src/sticker-tool.css). The figure reaches out of the
 * page's column as far as the window lets it; the tool is never drawn over
 * 80% of its size (Leo, 2026-12-02), never taller than the window has under the docs' bar, and
 * never under half size (a phone scrolls it sideways instead). Its size is
 * the stylesheet's alone, so the page is laid out right before any of this
 * runs (a chapter gone to by its address lands on its line); what is
 * measured here is only how far the tool is scaled, for the things drawn
 * at their true size inside it (the demo cursor, a hairline).
 */
function Stage({ steps, start }: { steps: Array<DemoStep>; start?: Start }) {
  const box = useRef<HTMLDivElement>(null)
  // The scale each way: the box is a whole number of pixels both ways, so
  // the two are a hair apart (src/sticker-tool.css).
  const [k, setK] = useState<[number, number] | null>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () =>
      setK(
        el.clientWidth
          ? [el.clientWidth / W, el.clientHeight / H || el.clientWidth / W]
          : null
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <figure className="stkf">
      <div className="stkf-fit">
        <div ref={box} className="stkf-box">
          <div
            className="stkf-scale"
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
            {/* (The back-to-top pill keeps out of the tool's way: its
                dialogs' buttons are where the pill rests.) */}
            <div className="stkf-frame" data-figure data-clear-pill>
              <DemoCursor steps={steps}>
                <StickerTool start={start} />
              </DemoCursor>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

const row = (name: string) => `[data-row='${name}']`

const CATALOG_STEPS: Array<DemoStep> = [
  // (Whatever a visitor left open is put back first.)
  { on: `${row("05_lovethis")} [data-chevron]`, click: "close", rest: 200 },
  { on: `${row("5_heart")} [data-chevron]`, click: "close", rest: 200 },
  {
    on: `${row("vday19_valentine")} .stk-name`,
    rest: 600,
    note: {
      kind: "direction",
      title: "Rows",
      text: "Click only the chevron to only expand. Clicking on the rest of the row expands and selects it.",
      on: row("vday19_valentine"),
    },
  },
  {
    on: `${row("05_lovethis")} [data-chevron]`,
    click: "open",
    rest: 500,
    note: {
      kind: "concept",
      title: "Expandable asset list",
      text: "A minimal asset list keeps it simple, and allows for expansion into a detailed view.",
      on: `${row("05_lovethis")} + .stk-subhead`,
    },
  },
  { on: `${row("5_heart")} [data-chevron]`, click: "open", rest: 500 },
  {
    on: "[data-rows]",
    scroll: 55,
    rest: 500,
    note: {
      kind: "direction",
      title: "Header",
      text: "Subtle scroll shadow.",
      on: ".stk-head",
    },
  },
  { on: "[data-rows]", scroll: 0, rest: 300 },
  {
    on: `${row("vday19_valentine")} [data-switch]`,
    click: true,
    rest: 500,
    note: {
      kind: "direction",
      title: "Status",
      text: "Should this say Enabled? Or should Disabled say something else?",
      on: `${row("vday19_valentine")} .stk-status`,
    },
  },
  { on: `${row("vday19_valentine")} [data-switch]`, click: true, rest: 400 },
  {
    on: "[data-search]",
    type: "love",
    rest: 700,
    note: {
      kind: "discovery",
      title: "Search",
      text: "Searching for a specific asset was incredibly difficult in the old tool, without its effect name or ID.",
    },
  },
  { on: "[data-clear]", click: true, rest: 400 },
  { on: `${row("5_heart")} [data-chevron]`, click: "close", rest: 300 },
  { on: `${row("05_lovethis")} [data-chevron]`, click: "close", rest: 700 },
]

const PREVIEW_STEPS: Array<DemoStep> = [
  { on: "[data-panel] [data-close]", click: true, rest: 200 },
  {
    on: "[data-act='preview']",
    click: "open",
    rest: 500,
    note: {
      kind: "concept",
      title: "WYSIWYG",
      text: "What you see is what you get. Internal users see the changes they’ve made, in real time, exactly as they would look in the tray on the front end.",
      on: "[data-tray]",
    },
  },
  { on: "[data-tile='05_lovethis']", rest: 500 },
  {
    on: "[data-tile='whm_heart']",
    drag: 7,
    note: {
      kind: "concept",
      title: "Drag + Drop",
      text: "Drag and drop to change the order in which sticker assets are placed. It works reciprocally with the tray, the asset list, and tap state orders.",
    },
  },
  {
    on: `${row("whm_heart")} .stk-num`,
    rest: 500,
    note: {
      kind: "discovery",
      title: "Manual indexing",
      text: "In the old tool, internal users could not simply change the order of one asset. They had to change the order of every other asset in the batch too.",
    },
  },
  { on: "[data-tile='whm_heart']", drag: 1, rest: 300 },
  {
    on: "[data-tile='6_iheart']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Tray Preview",
      text: "Click to see details, drag and drop to reorder.",
      on: "[data-panel]",
    },
  },
  { on: "[data-panel] [data-close]", click: true, rest: 400 },
  { on: `${row("6_iheart")} [data-chevron]`, click: "close", rest: 300 },
  { on: "[data-act='preview']", click: "close", rest: 800 },
]

const DETAILS_STEPS: Array<DemoStep> = [
  { on: "[data-panel] [data-close]", click: true, rest: 200 },
  {
    on: `${row("05_lovethis")} .stk-name`,
    click: true,
    rest: 600,
    note: {
      kind: "concept",
      title: "Details",
      text: "An expanded view, which includes tap states, GKs, and the last person to edit.",
      on: "[data-panel]",
    },
  },
  { on: "[data-tab='gks']", click: true, rest: 900 },
  {
    on: "[data-tab='collections']",
    click: true,
    rest: 600,
    note: {
      kind: "discovery",
      title: "Collections",
      text: "In the old tool a sticker would not show up in the tray, even activated and under the right GK and ordering index, if it did not belong to a sticker collection.",
      on: "[data-panel] .stk-set",
    },
  },
  {
    on: "[data-tab='activity']",
    click: true,
    rest: 600,
    note: {
      kind: "concept",
      title: "Activity",
      text: "The last person to edit, and when.",
      on: "[data-panel] .stk-activity",
    },
  },
  { on: "[data-tab='assets']", click: true, rest: 600 },
  { on: "[data-panel] [data-close]", click: true, rest: 400 },
  { on: `${row("05_lovethis")} [data-chevron]`, click: "close", rest: 800 },
]

const BULK_STEPS: Array<DemoStep> = [
  { on: "[data-modal] [data-close]", click: true, rest: 200 },
  { on: `${row("6_iheart")} [data-check]`, click: true, rest: 300 },
  {
    on: `${row("05_lovethis")} [data-check]`,
    click: true,
    rest: 500,
    note: {
      kind: "discovery",
      title: "Time-consuming UI",
      text: "Most fields in the old tool did not allow multiple inputs at a time, and required a manual refresh to verify any changes.",
      on: ".stk-bulk",
    },
  },
  {
    on: "[data-act='gks']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Bulk Edit",
      text: "GKs here. The same for collections and tags.",
      on: "[data-modal]",
    },
  },
  { on: "[data-modal] [data-cancel]", click: true, rest: 400 },
  { on: "[data-act='status']", click: true, rest: 600 },
  { on: "[data-modal] [data-switch]", click: true, rest: 500 },
  { on: "[data-modal] [data-apply]", click: true, rest: 900 },
  // (The one sticker that was active is put back.)
  { on: `${row("6_iheart")} [data-switch]`, click: true, rest: 800 },
]

const UPLOAD_STEPS: Array<DemoStep> = [
  { on: "[data-modal] [data-close]", click: true, rest: 200 },
  {
    on: "[data-act='upload']",
    click: true,
    rest: 600,
    note: {
      kind: "discovery",
      title: "Upload",
      text: "Deploying one sticker with the old tool took six steps, four of them ending in a manual refresh.",
      on: "[data-modal]",
    },
  },
  { on: "[data-choose]", click: true, rest: 500 },
  { on: "[data-choose]", click: true, rest: 300 },
  { on: "[data-choose]", click: true, rest: 300 },
  { on: "[data-choose]", click: true, rest: 1100 },
  { on: "[data-up]", nth: 3, at: [0.05, 0.5], drag: 1, rest: 300 },
  { on: "[data-up] [data-field='name']", nth: 0, type: "livin’ the dream" },
  { on: "[data-up] [data-field='name']", nth: 1, type: "nice" },
  { on: "[data-up] [data-field='tap']", nth: 1, type: "1" },
  { on: "[data-up] [data-field='name']", nth: 2, type: "good vibes" },
  { on: "[data-up] [data-field='group']", nth: 2, type: "1" },
  { on: "[data-up] [data-field='name']", nth: 3, type: "it’s lit" },
  {
    on: "[data-up] [data-field='group']",
    nth: 3,
    type: "2",
    rest: 500,
    note: {
      kind: "concept",
      title: "Filled & Grouped",
      text: "Several stickers at once. A group order and a tap order for each, so a sticker goes in with its tap variants.",
      on: "[data-modal]",
    },
  },
  { on: "[data-modal] [data-apply]", click: true, rest: 900 },
]

export const CatalogDoc = () => <Stage steps={CATALOG_STEPS} />
export const PreviewDoc = () => <Stage steps={PREVIEW_STEPS} />
export const DetailsDoc = () => <Stage steps={DETAILS_STEPS} />
export const BulkDoc = () => <Stage steps={BULK_STEPS} />
export const UploadDoc = () => <Stage steps={UPLOAD_STEPS} />

// The file's two earlier rounds, as frames exported from it (the photos of
// people in them covered by a plain disc). What is said under each is what
// the frame shows, and one of the notes written beside the last round.
const ROUNDS: Array<{
  src: string
  width: number
  height: number
  name: string
  text: string
}> = [
  {
    src: "/work/stickers/rounds/round-1.webp",
    width: 1440,
    height: 900,
    name: "Round 1",
    text: "Three panes at once: the tray under a View as menu, the list, and one sticker’s details.",
  },
  {
    src: "/work/stickers/rounds/round-2.webp",
    width: 1920,
    height: 1080,
    name: "Round 2",
    text: "One wide table, with status, tray order, name, ID, sticker type, gatekeepers, and collections in columns.",
  },
  {
    src: "/work/stickers/rounds/round-2-details.webp",
    width: 1920,
    height: 1080,
    name: "Round 2: Details",
    text: "A sticker selected: its assets, gatekeepers, collections, and an activity log beside the table.",
  },
  {
    src: "/work/stickers/rounds/round-2-upload.webp",
    width: 1920,
    height: 1080,
    name: "Round 2: Upload",
    text: "Upload as a dialog. The last round dropped the sticker type: “removed ‘sticker type’ per suggestion,” a note beside it says.",
  },
]

export function RoundsDoc() {
  return (
    <div className="stkf">
      <ul
        tabIndex={0}
        aria-label="Earlier rounds"
        className="stkr scrollbar-hide"
      >
        {ROUNDS.map((round) => (
          <li key={round.src}>
            <figure>
              <img
                src={round.src}
                width={round.width}
                height={round.height}
                loading="lazy"
                alt={`${round.name}: ${round.text}`}
              />
              <figcaption>
                <b>{round.name}</b>
                {round.text}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  )
}
