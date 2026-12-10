import { useEffect, useRef } from "react"
import {
  AudioPlayer,
  MetadataPage,
  Video,
} from "@/components/work/anthropic/pages/molecules"
import { SubnavArticle } from "@/components/work/anthropic/pages/molecules/article"
import {
  TYPOGRAPHY_DEMO,
  TypographyText,
} from "@/components/work/anthropic/pages/organisms-article"
import {
  CODE_DEMO,
  CodeArticle,
} from "@/components/work/anthropic/pages/organisms-media/code"
import { ClaudeNarrator } from "@/components/work/anthropic/pages/organisms-media/narrator"
import {
  TOOLTIP_DEMO,
  TooltipArticle,
} from "@/components/work/anthropic/pages/organisms-site"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// A post, whole, in one figure (Leo, 2026-12-09: "i really mean for these
// to be in 1 figure with a mock skeleton post, except for the components",
// then "bring article into this Post pieces too and show the other audio
// player variants in the preview too"): a skeleton of an analysis in a
// browser's window, and real in it, down the page, the subnav under its
// header, the metadata beside its opening, the audio player that reads it aloud, the text's own parts (drop cap, citation, footnotes, links, a
// list, the two quotes), the code block, snippet, and terminal, the
// tooltips, and the video, with the narrator held in the window's corner.
// The Stage names them at its top left (`stops` on the part), and the demo
// cursor goes through them in turn, scrolling the window to each. Each
// thing's steps are the docs' own.

export const POST_STOPS = [
  "Subnav",
  "Metadata",
  "Audio Player",
  "Typography",
  "Code",
  "Tooltip",
  "Video",
]

/** The docs' steps for a thing, without the grips (the window keeps its
    width here), opening with the thing brought into the window whole. */
const stretch = (
  stop: string,
  whole: string,
  steps: Array<DemoStep>
): Array<DemoStep> => [
  { on: whole, idle: true, at: [0.5, 0.3], rest: 300, spot: whole, stop },
  ...steps.filter((step) => !step.on.includes("cds-resize-grip")),
]

/** How far down the narrowed post (of 100) its inline player has left
    the window, with skeleton paragraphs in sight. */
const AWAY = 14

const STEPS: Array<DemoStep> = [
  {
    on: ".ads-article-window",
    scroll: 0,
    idle: true,
    at: [0.5, 0.5],
    stop: "Subnav",
  },
  { on: ".ads-article-window", scroll: 6, at: [0.5, 0.6], rest: 1000 },
  { on: ".ads-subnav-bar", click: "open", rest: 500 },
  { on: ".ads-subnav-item", nth: 3 },
  { on: ".ads-subnav-item", nth: 1, click: true, rest: 1600 },
  {
    on: ".ads-article-window",
    scroll: 0,
    at: [0.5, 0.5],
    rest: 500,
    stop: "Metadata",
  },
  { on: ".ads-meta-icon", nth: 0, rest: 600, spot: ".ads-meta-page-info" },
  { on: ".ads-meta-icon", nth: 2, rest: 600, spot: ".ads-meta-page-info" },
  { on: ".ads-meta-link", rest: 900, spot: ".ads-meta-page-info" },
  // The player's whole story at this stop (Leo, 2026-12-10: "demo the
  // inline one… then resize device to show mobile inline version then
  // scroll through some skeleton until inline is out of view then sticky
  // player arrives and that gets demoed, then resize back and continue on
  // to typohraphy"): the inline player tried wide; the window narrowed to
  // a phone, where it is tried again; the post scrolled on until it has
  // left the window, which is when the narrator comes up in the corner
  // (`Post`, below); the narrator tried; and the window let out again.
  // (These keep their grip steps, so they are not through `stretch`.)
  {
    on: ".stg-post-audio",
    idle: true,
    at: [0.5, 0.3],
    rest: 300,
    spot: ".stg-post-audio",
    stop: "Audio Player",
  },
  { on: ".stg-post-audio .ads-audio-play", click: true, rest: 1600 },
  {
    on: ".stg-post-audio .ads-audio-bar",
    at: [0.3, 0.5],
    click: true,
    rest: 800,
  },
  { on: ".stg-post-audio .ads-audio-play", click: true, rest: 400 },
  { on: ".ads-audio-voice", rest: 900 },
  { on: ".cds-resize-grip", nth: 1, drag: 390, rest: 500 },
  {
    on: ".stg-post-audio",
    idle: true,
    at: [0.5, 0.5],
    rest: 500,
    spot: ".stg-post-audio",
  },
  { on: ".stg-post-audio .ads-audio-play", click: true, rest: 1600 },
  { on: ".stg-post-audio .ads-audio-play", click: true, rest: 400 },
  { on: ".ads-article-window", scroll: AWAY, at: [0.5, 0.6], rest: 900 },
  { on: ".ads-narrator-play", click: true, rest: 2600, spot: ".ads-narrator" },
  { on: ".ads-narrator-thumb", drag: 200, rest: 1400 },
  { on: ".ads-narrator-play", click: true, rest: 700 },
  { on: ".ads-narrator-thumb", drag: 0, rest: 400 },
  { on: ".cds-resize-grip", nth: 1, drag: 4000, rest: 500 },
  ...stretch("Typography", ".ads-lr-drop", TYPOGRAPHY_DEMO),
  ...stretch("Code", "[data-part=block]", CODE_DEMO),
  ...stretch(
    "Tooltip",
    ".ads-demo-tip-figure",
    // (Its last step rests on the figure's foot, which is the docs'.)
    TOOLTIP_DEMO.slice(0, -1)
  ),
  ...stretch("Video", ".ads-video", [
    { on: ".ads-video .ads-play", click: true, rest: 700 },
    { on: ".ads-video-player", idle: true, at: [0.5, 0.82], rest: 3000 },
    { on: ".ads-video-player", at: [0.5, 0.5], click: true, rest: 500 },
  ]),
]

/**
 * The post's page. It has one player in its text, the one that reads the
 * article aloud, and the narrator in the window's corner is what that
 * player becomes once it has scrolled out of the window (Leo, 2026-12-09:
 * "only show this audio player inline, and the sticky bottom right one it
 * becomes when the inline one scrolls away"; the podcast's player and the
 * two narrow versions were here for an hour, which he had not meant).
 */
function Post() {
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = page.current
    const inline = el?.querySelector(".stg-post-audio")
    const root = el?.querySelector(".ads-article-window")
    if (!el || !inline || !root) return
    const watcher = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-away", !entry.isIntersecting)
      },
      // (Less the subnav's bar, which lies over the window's top.)
      { root, rootMargin: "-48px 0px 0px 0px" }
    )
    watcher.observe(inline)
    return () => watcher.disconnect()
  }, [])
  return (
    <div ref={page} className="ads-om-page ads-narrator-page">
      <SubnavArticle
        brief
        top={<MetadataPage />}
        inserts={{
          0: (
            <div className="stg-post-audio">
              <AudioPlayer version={2} />
            </div>
          ),
          6: <Video />,
        }}
        blocks={{
          1: (
            <div className="ads-lr-page stg-post-block">
              <div className="ads-lr-column">
                <TypographyText />
              </div>
            </div>
          ),
          3: (
            <div className="stg-post-block">
              <CodeArticle />
            </div>
          ),
          5: (
            <div className="stg-post-block">
              <TooltipArticle />
            </div>
          ),
        }}
      />
      <ClaudeNarrator />
    </div>
  )
}

export function PostPage() {
  return (
    <Specimen figure>
      <DemoCursor steps={STEPS}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          sizes={[["Desktop"], ["Tablet", 1023], ["Mobile", 639]]}
          className="stg-post"
        >
          <Post />
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}
