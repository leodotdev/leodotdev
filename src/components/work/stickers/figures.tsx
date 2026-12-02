import { BROWSER_BAR, BrowserBar } from "@/components/work/browser-bar"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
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
  // The browser's bar over the tool, and the tool at its full size: two
  // picks from the figures' menu (figure-prefs.ts). The stylesheet sizes
  // the figure for each by these two attributes.
  const { chrome, full } = useFigurePrefs()
  const high = H + (chrome ? BROWSER_BAR : 0)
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
      className="stkf"
      data-chrome={chrome || undefined}
      data-full={full || undefined}
    >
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
            {/* (No address: the tool's own was an internal one.) */}
            {chrome && <BrowserBar url="Sticker Tool" />}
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

/*
 * Before: what each chapter's design replaced (Leo, 2026-12-02: "I'd also
 * like the whole project be a more Before & After story. Showing and
 * explaining previous workflows and painpoints alongside my final hifi
 * designs"). The old tool's screens are cut from the team's own slides
 * (public/work/stickers/before/, named for the slide), and what is said
 * under each is the slide's own finding, in the team's words as nearly as
 * they can be read off it. The line over the design that follows is Leo's,
 * and says only what the design file shows.
 */
type Pain = { slide: number; wide?: boolean; name: string; text: string }

const BEFORE: Partial<Record<string, { pains: Array<Pain>; after: string }>> = {
  catalog: {
    pains: [
      {
        slide: 14,
        name: "Search Dysfunction",
        text: "Searching for a specific asset is incredibly difficult in the sticker tool, given that you don’t have the effect name or ID. The provided filters do not yield much relief, given that most stickers are static.",
      },
      {
        slide: 16,
        name: "Disorderly Storage",
        text: "The sticker tool does not offer an asset archive, and subsequently there are multitudes of inactive assets sitting where they sat when they were active, cluttering the tool, and occupying tray slots that could be allocated to new sticker batches.",
      },
    ],
    after:
      "Every sticker in one list, with a search that takes filters like “Tag includes heart”. A row opens to its assets, and each asset can be archived where it is.",
  },
  preview: {
    pains: [
      {
        slide: 13,
        name: "Manual Indexing",
        text: "Changing the order an asset sits at while in the camera tray is quite a challenging task. Internal users cannot simply change the order of one asset, but instead must also change the order of every other asset in the batch.",
      },
      {
        slide: 8,
        wide: true,
        name: "Step 6: Designate Tray Order",
        text: "Inspirations does not automatically refresh after sticker name and order index submission. The user must manually refresh the page to see changes, and they must also search for their sticker after it has moved to its new order.",
      },
    ],
    after:
      "The tray as the camera shows it, beside the list. A sticker is dragged to its place, and there is nothing to refresh.",
  },
  details: {
    pains: [
      {
        slide: 6,
        wide: true,
        name: "Step 4: Assign Gatekeeper",
        text: "Inspirations doesn’t automatically refresh after GK submission. The user must manually refresh to see changes. Multiple GKs can be submitted without a refresh, but the user won’t see the changes they’ve made without refreshing.",
      },
      {
        slide: 7,
        wide: true,
        name: "Step 5: Assign Sticker Collection",
        text: "Adding your sticker to a sticker collection is quick and easy. However your sticker will not show up in the tray, even if it is activated and under the right GK and ordering index, if it does not belong to a sticker collection.",
      },
    ],
    after:
      "One panel for one sticker: its assets, gatekeepers, collections, and activity, each changed in place.",
  },
  bulk: {
    pains: [
      {
        slide: 15,
        name: "Time-Consuming UI",
        text: "Most fields do not allow multiple inputs at a time and require a manual refresh in order to verify any changes. This tends to be an issue with users that are new to the sticker tool, as it is not the most intuitive interface to learn how to operate.",
      },
      {
        slide: 5,
        wide: true,
        name: "Step 3: Add Sticker Labels",
        text: "Inspirations doesn’t allow the input of two labels or tap state orders at once. The user is forced to input each label and tap state order one at a time.",
      },
    ],
    after:
      "Any number of stickers selected, and one change made to all of them.",
  },
  upload: {
    pains: [
      {
        slide: 3,
        wide: true,
        name: "Step 1: Upload New Sticker",
        text: "Inspirations doesn’t automatically refresh when a new sticker is submitted. There’s also no way to find your newly uploaded sticker except for scrolling and copying and pasting into the finder.",
      },
      {
        slide: 4,
        wide: true,
        name: "Step 2: Add Tap State Variants",
        text: "Inspirations doesn’t automatically refresh when a new tap state is submitted. You must refresh Inspirations manually to be able to view your changes.",
      },
    ],
    after:
      "Several stickers in one dialog, each named, labelled, grouped, and put in order before any of them is added.",
  },
}

/** A chapter's Before row and the line over its design, if it has them. */
export function Before({ slug }: { slug: string }) {
  const chapter = BEFORE[slug]
  if (!chapter) return null
  return (
    <>
      <div className="flex flex-col gap-1 pb-4">
        <h3 className="font-semibold">Before</h3>
        <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
          The old tool, and what the team’s research found in it.
        </p>
      </div>
      {/* The old tool's screens in a figure of their own, as wide as the
          tool's figure under it (Leo, 2026-12-02: "before previews should
          be within a figure"; they were a loose row of pictures). */}
      <figure className="stkf stkb" aria-label="Before">
        <ul>
          {chapter.pains.map((pain) => (
            <li key={pain.slide}>
              <img
                src={`/work/stickers/before/before-${String(pain.slide).padStart(2, "0")}.webp`}
                // (The two shapes the slides cut their screenshots to.)
                width={pain.wide ? 1508 : 1151}
                height={pain.wide ? 796 : 569}
                loading="lazy"
                alt={`The old tool: ${pain.name}`}
              />
              <p>
                <b>{pain.name}</b>
                {pain.text}
              </p>
            </li>
          ))}
        </ul>
      </figure>
      <div className="flex flex-col gap-1 pb-6">
        <h3 className="font-semibold">After</h3>
        <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
          {chapter.after}
        </p>
      </div>
    </>
  )
}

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
    // As wide as the window, so a frame runs off its edge and is not cut
    // at the column's (Leo, 2026-12-02: "earlier rounds h scroll shouldnt
    // clip, they can be full bleed"); the first frame starts on the column.
    <div>
      <ul
        tabIndex={0}
        aria-label="Earlier rounds"
        className="stkr bleed scrollbar-hide"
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
