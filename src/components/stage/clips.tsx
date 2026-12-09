import { useEffect, useRef, useState } from "react"
import {
  CLIPS,
  animated,
  still,
  stream,
  useDriftStrip,
} from "@/components/work/claude/media"
import type { Clip } from "@/components/work/claude/media"

// The studio's clips of the finished site, as one large row in the Stage
// that scrolls sideways (Leo, 2026-12-09: "overview vidoes/images can be a
// large hscroll like we had before this whole redesign, but within the
// stage"; for a day they were a bento of three rows, all in sight at once):
// each clip as tall as the Stage has and as wide as its shape asks, the row
// reaching the Stage's two edges, drifting slowly from its start to its end
// and taking a drag and a throw, as the docs' strip does (`useDriftStrip`).
// Laid out by `.stg-strip` in src/stage.css.

export function ClipsStrip() {
  const { strip, items } = useDriftStrip(CLIPS)
  return (
    <ul
      ref={strip}
      aria-label="Clips of the finished site"
      className="stg-strip"
    >
      {items.map((clip) => (
        <Tile key={clip.id} {...clip} />
      ))}
    </ul>
  )
}

/** One clip: its poster in its own color's tile, then the clip over it. */
function Tile({ id, ratio, label, tone }: Clip) {
  const video = useRef<HTMLVideoElement>(null)
  // The stream where the browser plays HLS itself; elsewhere the clip's
  // moving picture.
  const [streams, setStreams] = useState(true)
  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!el.canPlayType("application/vnd.apple.mpegurl")) {
      void Promise.resolve().then(() => setStreams(false))
      return
    }
    el.src = stream(id)
    el.play().catch(() => {})
  }, [id])
  return (
    <li className="stg-clip" style={{ aspectRatio: ratio, background: tone }}>
      <img src={still(id)} alt="" aria-hidden />
      {streams ? (
        <video
          ref={video}
          aria-label={label}
          muted
          loop
          playsInline
          onError={() => setStreams(false)}
        />
      ) : (
        <img src={animated(id)} alt={label} />
      )}
    </li>
  )
}
