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
import {
  ClaudeNarrator,
  NARRATOR_DEMO,
} from "@/components/work/anthropic/pages/organisms-media/narrator"
import {
  TOOLTIP_DEMO,
  TooltipArticle,
} from "@/components/work/anthropic/pages/organisms-site"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Lines } from "@/components/work/claude/skeleton"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// A post, whole, in one figure (Leo, 2026-12-09: "i really mean for these
// to be in 1 figure with a mock skeleton post, except for the components",
// then "bring article into this Post pieces too and show the other audio
// player variants in the preview too"): a skeleton of an analysis in a
// browser's window, and real in it, down the page, the subnav under its
// header, the metadata beside its opening, the audio player in its four
// versions, the text's own parts (drop cap, citation, footnotes, links, a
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
  "Narrator",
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
  ...stretch("Audio Player", ".stg-post-audio", [
    {
      on: '.ads-audio[data-version="2"] .ads-audio-play',
      click: true,
      rest: 1600,
    },
    { on: '.ads-audio[data-version="2"] .ads-audio-play', click: true },
    { on: ".ads-audio-voice", rest: 900 },
    {
      on: '.ads-audio[data-version="1"] .ads-audio-play',
      click: true,
      rest: 1400,
      spot: '.ads-audio[data-version="1"]',
    },
    {
      on: '.ads-audio[data-version="1"] .ads-audio-bar',
      at: [0.3, 0.5],
      click: true,
      rest: 800,
    },
    {
      on: '.ads-audio[data-version="1"] .ads-audio-play',
      click: true,
      rest: 500,
    },
    {
      on: ".stg-post-narrow .ads-audio-play",
      click: true,
      rest: 1200,
      spot: ".stg-post-narrow",
    },
    { on: ".stg-post-narrow .ads-audio-play", click: true, rest: 400 },
  ]),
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
  // (The narrator stays in the window's corner: nothing to scroll to.)
  {
    on: ".ads-narrator-play",
    click: true,
    rest: 2600,
    stop: "Narrator",
  },
  ...NARRATOR_DEMO.slice(1, 3),
]

/** The player's four versions as the file draws them: Wide and Narrow, a
    podcast's and the Claude state's. */
function Players() {
  return (
    <div className="stg-post-audio flex flex-col gap-5">
      {/* The post's own player comes first: the Claude state, which reads
          the article aloud (Leo, 2026-12-09, of the podcast's player at
          the head of the post: "this should be the inline"). */}
      <AudioPlayer version={2} />
      <Lines count={3} last="58%" />
      <AudioPlayer />
      <Lines count={2} last="76%" />
      <div className="stg-post-narrow flex flex-wrap gap-5">
        <div className="w-[295px] max-w-full">
          <AudioPlayer />
        </div>
        <div className="w-[295px] max-w-full">
          <AudioPlayer version={2} />
        </div>
      </div>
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
          <div className="ads-om-page ads-narrator-page">
            <SubnavArticle
              top={<MetadataPage />}
              inserts={{ 0: <Players />, 6: <Video /> }}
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
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}
