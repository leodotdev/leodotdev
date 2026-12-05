import { useEffect, useState } from "react"
import { TbPlayerPlayFilled, TbX } from "react-icons/tb"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import {
  SkeletonCarouselUi,
  SkeletonHeader,
} from "@/components/work/claude/skeleton"
import { Section, Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import { Pic } from "@/components/work/pic"

const quiet = { "data-wave-hover": "off", "data-wave-manual": true } as const

// The wall's logos, exported from the Figma file as SVGs, in its order.
const LOGOS = [
  ["usf", "University of San Francisco"],
  ["lse", "LSE"],
  ["northeastern", "Northeastern University"],
  ["champlain", "Champlain College"],
  ["northumbria", "Northumbria University"],
  ["decagon", "Decagon"],
  ["intercom", "Intercom"],
  ["gitlab", "GitLab"],
  ["asapp", "ASAPP"],
]

export function Playhead({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      className="cds-playhead"
      aria-label="Play"
      onClick={onClick}
      {...quiet}
    >
      <TbPlayerPlayFilled aria-hidden />
    </button>
  )
}

/**
 * The logo wall and the two videos on one page (Leo, 2026-12-04: one figure
 * in place of three): as on the home page, a video under its section's
 * header and over a carousel's controls, the logo wall, then a reel. The
 * video opens in a lightbox, which here covers the figure, not the window.
 */
function MediaPage() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div className="cds-lightbox-page">
      <div className="cds-doc-page">
        <div className="flex flex-col gap-12">
          <SkeletonHeader line />
          <div className="flex justify-center">
            <div className="cds-video cds-video-wide">
              <Playhead onClick={() => setOpen(true)} />
            </div>
          </div>
          <SkeletonCarouselUi />
        </div>
        <div className="cds-logo-wall">
          <div>
            {LOGOS.map(([file, name]) => (
              <Pic
                key={file}
                src={`/work/claude/logos/${file}.svg`}
                alt={name}
                width={279}
                height={64}
                loading="lazy"
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center gap-12">
          <SkeletonHeader />
          <div className="cds-video cds-reel">
            <Playhead />
          </div>
        </div>
      </div>
      {open && (
        <div className="cds-lightbox">
          <div>
            <button
              type="button"
              className="cds-lightbox-close"
              aria-label="Close"
              onClick={() => setOpen(false)}
              {...quiet}
            >
              <TbX aria-hidden />
            </button>
            <div className="cds-video" />
          </div>
        </div>
      )}
    </div>
  )
}

// What the demo cursor tries: it rests on the logo wall, then plays the
// video, which opens in the lightbox, closes it, and presses the reel's
// playhead, which grows a little under it. The notes are from the
// descriptions beside the Lightbox and the Reel in the file.
const MEDIA_DEMO: Array<DemoStep> = [
  {
    on: ".cds-logo-wall",
    idle: true,
    rest: 1800,
    spot: ".cds-logo-wall",
  },
  {
    on: ".cds-video-wide .cds-playhead",
    click: true,
    rest: 900,
    spot: ".cds-video-wide",
    note: {
      kind: "concept",
      title: "Darkened background",
      text: "The page darkens behind the video, so I checked the controls’ contrast against that too.",
      on: ".cds-lightbox",
    },
  },
  { on: ".cds-lightbox .cds-video", rest: 1400 },
  { on: ".cds-lightbox-close", click: true, rest: 700 },
  {
    on: ".cds-reel .cds-playhead",
    click: true,
    rest: 900,
    spot: ".cds-reel",
    note: {
      kind: "concept",
      title: "Video: Playhead",
      text: "How the playhead follows the pointer is something I prototyped for the team.",
    },
  },
  { on: ".cds-reel", at: [0.5, 0.88], rest: 1800, spot: ".cds-reel" },
]

export function MediaDoc() {
  return (
    <Section>
      <Specimen figure className="[container-type:inline-size]">
        <DemoCursor steps={MEDIA_DEMO}>
          <MediaPage />
        </DemoCursor>
      </Specimen>
    </Section>
  )
}
