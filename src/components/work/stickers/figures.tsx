import { useNestedScroll } from "@/components/work/nested-scroll"
import { Lightbox } from "@/components/work/stickers/lightbox"
import type { Shot } from "@/components/work/stickers/lightbox"
import { BROWSER_BAR, BrowserBar } from "@/components/work/browser-bar"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
import { useLayoutEffect, useRef, useState, useMemo } from "react"
import { StickerTool } from "@/components/work/stickers/tool"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { useDriftStrip } from "@/components/work/claude/media"
import type { Start } from "@/components/work/stickers/tool"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// /work/stickers' figures: the file's last round, a figure to a tab, each
// the same working tool started where its tab is. A figure's demo cursor
// tries the tool and tells its story. A note says only what Leo
// contributed, in his first person (Leo, 2026-12-02: "annotation notes are
// too repetitive of the before captions. annotations should really only
// ever explain my contribution"): what he designed, as his design file
// shows it, or a note he wrote beside its frames. What the team's research
// found in the old tool is the Before figure's to say, and the notes used
// to repeat it (a problem from the audit in green, a proposal from the
// deck in blue); those are gone.

const W = 1366
const NO_PAINS: Array<Pain> = []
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
function Stage({
  steps,
  start,
  story,
}: {
  steps: Array<DemoStep>
  start?: Start
  /**
   * A tab's slug: the preview opens on the old tool's screens for that
   * part, one at a time over the tool, the demo cursor telling the team's
   * finding of each as a note and pressing on to the next, and the last
   * gives way to the working tool, which the cursor then tries (the
   * Stage; Leo, 2026-12-10: "show the before shots in the preview, explain
   * them with notes/annotations, then move on in the a same preview,
   * transistion some way to new design actual preview and run the demo").
   * A visitor's press on a screen moves on too.
   */
  story?: string
}) {
  const pains = (story && BEFORE[story]?.pains) || NO_PAINS
  // Which old screen shows; past the last, the tool.
  const [shot, setShot] = useState(0)
  // The last screen, kept for the length of its way out.
  const [leaving, setLeaving] = useState(false)
  const told = useMemo(
    () => [
      ...pains.flatMap((pain, i): Array<DemoStep> => [
        {
          on: `[data-before="${i}"]`,
          at: [0.5, 0.5],
          idle: true,
          // (The Stage names the two at its top left: `stops`.)
          stop: i === 0 ? "Before" : undefined,
          note: { kind: "discovery", title: pain.name, text: pain.text },
        },
        { on: `[data-before="${i}"]`, at: [0.5, 0.5], click: true },
      ]),
      ...steps.map((step, i) =>
        i === 0 && pains.length ? { ...step, stop: "After" } : step
      ),
    ],
    [pains, steps]
  )
  // Its lists only scroll for a visitor who has clicked in.
  const [nest, setNest] = useState<HTMLElement | null>(null)
  useNestedScroll(nest)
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
    const measure = () => {
      // (The height it is laid out at is the stylesheet's to say: the
      // Stage lays the tool out taller, at its previews' shape.)
      const tall =
        Number(getComputedStyle(el).getPropertyValue("--stkf-high")) || high
      setK(
        el.clientWidth
          ? [el.clientWidth / W, el.clientHeight / tall || el.clientWidth / W]
          : null
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [high])
  return (
    <figure
      ref={setNest}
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
              <DemoCursor
                steps={told}
                // Each round starts on the old tool again, so Before at
                // the Stage's top left goes back to its screens.
                onRound={
                  pains.length
                    ? () => {
                        setShot(0)
                        setLeaving(false)
                      }
                    : undefined
                }
              >
                <StickerTool start={start} />
                {(shot < pains.length || leaving) && (
                  <div
                    className="stkf-before"
                    data-out={shot >= pains.length || undefined}
                    onAnimationEnd={(e) => {
                      if (e.target === e.currentTarget) setLeaving(false)
                    }}
                  >
                    {pains.map((pain, i) => (
                      <button
                        key={pain.slide}
                        type="button"
                        // (Each keeps its hook: sent on to After, the
                        // cursor presses them all at once.)
                        data-before={i}
                        data-on={
                          i === Math.min(shot, pains.length - 1) || undefined
                        }
                        aria-hidden={i !== shot || undefined}
                        tabIndex={i === shot ? 0 : -1}
                        aria-label={`The old tool: ${pain.name}. Next`}
                        onClick={() => {
                          if (i + 1 >= pains.length) setLeaving(true)
                          setShot((now) => Math.max(now, i + 1))
                        }}
                      >
                        <img
                          src={`/work/stickers/before/before-${String(pain.slide).padStart(2, "0")}.webp`}
                          alt=""
                          draggable={false}
                        />
                      </button>
                    ))}
                  </div>
                )}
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
      text: "I split a row’s two jobs: the chevron only opens it, and a click anywhere else opens and selects it.",
      on: row("vday19_valentine"),
    },
  },
  {
    on: `${row("05_lovethis")} [data-chevron]`,
    click: "open",
    rest: 500,
    note: {
      kind: "direction",
      title: "Assets in Place",
      text: "I put a sticker’s assets under its own row, so the list stays short until one is opened.",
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
      text: "I gave the header a subtle shadow for when the list scrolls under it.",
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
      text: "I put a switch on every row, and left its wording an open question in the file: should this say Enabled, or should Disabled say something else?",
      on: `${row("vday19_valentine")} .stk-status`,
    },
  },
  { on: `${row("vday19_valentine")} [data-switch]`, click: true, rest: 400 },
  {
    on: "[data-search]",
    type: "love",
    rest: 700,
    note: {
      kind: "direction",
      title: "Search",
      text: "I made search take filters as tokens, like “Tag includes heart”.",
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
      kind: "direction",
      title: "The Tray",
      text: "I drew the tray as the camera shows it, beside the list that changes it.",
      on: "[data-tray]",
    },
  },
  { on: "[data-tile='05_lovethis']", rest: 500 },
  {
    on: "[data-tile='whm_heart']",
    drag: 7,
    note: {
      kind: "direction",
      title: "Drag & Drop",
      text: "I made the tray’s order something you drag, with a line showing where the sticker will land.",
    },
  },
  {
    on: `${row("whm_heart")} .stk-num`,
    rest: 500,
  },
  { on: "[data-tile='whm_heart']", drag: 1, rest: 300 },
  {
    on: "[data-tile='6_iheart']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "One Line of Help",
      text: "I kept the panel’s instructions to one line: click to see details, drag and drop to reorder.",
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
      kind: "direction",
      title: "Details",
      text: "I gathered one sticker’s assets, gatekeepers, collections, and activity into one panel beside the list.",
      on: "[data-panel]",
    },
  },
  { on: "[data-tab='gks']", click: true, rest: 900 },
  {
    on: "[data-tab='collections']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Collections & Tags",
      text: "I put a sticker’s collections and tags on one tab, each added in place.",
      on: "[data-panel] .stk-set",
    },
  },
  {
    on: "[data-tab='activity']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "Activity",
      text: "I added a log of who last edited or uploaded a sticker, and when.",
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
      kind: "direction",
      title: "Bulk Edit",
      text: "I added Bulk Edit to the toolbar: select any number of stickers, then change them together.",
      on: ".stk-bulk",
    },
  },
  {
    on: "[data-act='gks']",
    click: true,
    rest: 600,
    note: {
      kind: "direction",
      title: "One Dialog, Three Uses",
      text: "I designed the dialog once, for gatekeepers, and noted beside it that collections and tags work the same way.",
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
      kind: "direction",
      title: "Upload",
      text: "I made upload one dialog that takes several stickers at once.",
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
      kind: "direction",
      title: "Grouped",
      text: "I gave each sticker a group number and a tap order, so a sticker goes in together with its tap variants.",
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

/** The same five on the Stage: the old tool's screens first, then the tool. */
export const CatalogStory = () => (
  <Stage steps={CATALOG_STEPS} story="catalog" />
)
export const PreviewStory = () => (
  <Stage steps={PREVIEW_STEPS} story="preview" />
)
export const DetailsStory = () => (
  <Stage steps={DETAILS_STEPS} story="details" />
)
export const BulkStory = () => <Stage steps={BULK_STEPS} story="bulk" />
export const UploadStory = () => <Stage steps={UPLOAD_STEPS} story="upload" />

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
export type Pain = { slide: number; wide?: boolean; name: string; text: string }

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
      "Several stickers in one dialog, each named, labeled, grouped, and put in order before any of them is added.",
  },
}

/** Every old screen with its finding, in the order of the team's audit:
    its six steps, then its four findings (the Stage's Before bento). */
export const PAINS: Array<Pain> = Object.values(BEFORE)
  .flatMap((chapter) => chapter?.pains ?? [])
  .sort(
    (a, b) =>
      Number(!a.name.startsWith("Step")) - Number(!b.name.startsWith("Step")) ||
      a.slide - b.slide
  )
export const painShot = (pain: Pain): Shot => ({
  src: `/work/stickers/before/before-${String(pain.slide).padStart(2, "0")}.webp`,
  width: pain.wide ? 1508 : 1151,
  height: pain.wide ? 796 : 569,
  alt: `The old tool: ${pain.name}`,
  label: pain.name,
  text: pain.text,
})

/** The line over a tab's design, if it has a Before to answer. */
export const afterOf = (slug: string) => BEFORE[slug]?.after

/**
 * A tab's Before figure: the old tool's screens in a figure of their own,
 * as wide as the tool's figure under it (Leo, 2026-12-02: "before previews
 * should be within a figure"; they were a loose row of pictures).
 */
export function Before({ slug }: { slug: string }) {
  const chapter = BEFORE[slug]
  // A press on a screen opens it large (Leo, 2026-12-02: "clicking before
  // shots in the figure should open in lite lightbox too").
  const [open, setOpen] = useState<number | null>(null)
  if (!chapter) return null
  const shots: Array<Shot> = chapter.pains.map((pain) => ({
    src: `/work/stickers/before/before-${String(pain.slide).padStart(2, "0")}.webp`,
    // (The two shapes the slides cut their screenshots to.)
    width: pain.wide ? 1508 : 1151,
    height: pain.wide ? 796 : 569,
    alt: `The old tool: ${pain.name}`,
    label: pain.name,
    text: pain.text,
  }))
  return (
    <figure className="stkf stkb" aria-label="Before">
      <ul>
        {shots.map((shot, i) => (
          <li key={shot.src}>
            <button
              type="button"
              aria-label={`Open large: ${shot.label}`}
              onClick={() => setOpen(i)}
            >
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                alt={shot.alt}
              />
            </button>
            <p>
              <b>{shot.label}</b>
              {shot.text}
            </p>
          </li>
        ))}
      </ul>
      <Lightbox shots={shots} at={open} go={setOpen} />
    </figure>
  )
}

// The file's two earlier rounds, as frames exported from it (the photos of
// people in them covered by a plain disc). What is said under each is what
// the frame shows, and one of the notes written beside the last round.
export const ROUNDS: Array<{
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

export function RoundsDoc({
  bare = false,
}: {
  /** In a box of its own (the Stage): the row does not reach the window. */
  bare?: boolean
}) {
  // A press on a frame opens it large, as a Before screen does.
  const [open, setOpen] = useState<number | null>(null)
  // (The row drifts, as every row of pictures does: `useDriftStrip`.)
  const { strip } = useDriftStrip(ROUNDS)
  const shots: Array<Shot> = ROUNDS.map((round) => ({
    src: round.src,
    width: round.width,
    height: round.height,
    alt: `${round.name}: ${round.text}`,
    label: round.name,
    text: round.text,
  }))
  return (
    // As wide as the window, so a frame runs off its edge and is not cut
    // at the column's (Leo, 2026-12-02: "earlier rounds h scroll shouldnt
    // clip, they can be full bleed"); the first frame starts on the column.
    <div>
      <ul
        tabIndex={0}
        aria-label="Explorations"
        ref={strip}
        className={
          bare ? "stkr stg-stk-row scrollbar-hide" : "stkr bleed scrollbar-hide"
        }
      >
        {ROUNDS.map((round, i) => (
          <li key={round.src}>
            <figure>
              <button
                type="button"
                aria-label={`Open large: ${round.name}`}
                onClick={() => setOpen(i)}
              >
                <img
                  src={round.src}
                  width={round.width}
                  height={round.height}
                  loading="lazy"
                  alt={`${round.name}: ${round.text}`}
                />
              </button>
              <figcaption>
                <b>{round.name}</b>
                {round.text}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox shots={shots} at={open} go={setOpen} />
    </div>
  )
}
