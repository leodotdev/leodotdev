import {
  AudioPlayer,
  MetadataPage,
  Video,
} from "@/components/work/anthropic/pages/molecules"
import { SubnavArticle } from "@/components/work/anthropic/pages/molecules/article"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// A post's pieces in one figure (Leo, 2026-12-09: "i really mean for these
// to be in 1 figure with a mock skeleton post, except for the components"):
// a skeleton of an analysis in a browser's window, and real in it the
// subnav under its header, the metadata beside its opening, the audio
// player in its first section, and the video further down. The Stage names
// the four at its top left (`stops` on the part), and the demo cursor goes
// through them in turn, scrolling the window to each.

export const POST_STOPS = ["Subnav", "Metadata", "Audio Player", "Video"]

const STEPS: Array<DemoStep> = [
  {
    on: ".ads-article-window",
    scroll: 0,
    idle: true,
    at: [0.5, 0.5],
    stop: "Subnav",
  },
  { on: ".ads-article-window", scroll: 22, at: [0.5, 0.6], rest: 1000 },
  { on: ".ads-subnav-bar", click: "open", rest: 500 },
  { on: ".ads-subnav-item", nth: 3 },
  { on: ".ads-subnav-item", nth: 5, click: true, rest: 1600 },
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
  // (The whole player is brought into the window first, then pressed.)
  {
    on: ".ads-audio",
    idle: true,
    rest: 300,
    spot: ".ads-audio",
    stop: "Audio Player",
  },
  { on: ".ads-audio-play", click: true, rest: 1600 },
  { on: ".ads-audio-bar", at: [0.3, 0.5], click: true, rest: 900 },
  { on: ".ads-audio-play", click: true, rest: 800 },
  {
    on: ".ads-video",
    idle: true,
    rest: 300,
    spot: ".ads-video",
    stop: "Video",
  },
  { on: ".ads-video .ads-play", click: true, rest: 700 },
  { on: ".ads-video-player", idle: true, at: [0.5, 0.82], rest: 3600 },
  { on: ".ads-video-player", at: [0.5, 0.5], click: true, rest: 500 },
  { on: ".ads-video", idle: true, at: [0.5, 0.82], rest: 1400 },
]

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
          <SubnavArticle
            top={<MetadataPage />}
            inserts={{ 0: <AudioPlayer />, 2: <Video /> }}
          />
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}
