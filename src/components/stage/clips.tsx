import { useEffect, useRef, useState } from "react"
import {
  CLIPS,
  animated,
  still,
  stream,
  useDriftStrip,
} from "@/components/work/claude/media"
import type { Clip, StripItem } from "@/components/work/claude/media"
import { ANTHROPIC_MEDIA } from "@/components/work/anthropic/media"

// The studio's clips of the finished site, as one large row in the Stage
// that scrolls sideways (Leo, 2026-12-09: "overview vidoes/images can be a
// large hscroll like we had before this whole redesign, but within the
// stage"; for a day they were a bento of three rows, all in sight at once):
// each clip the size it is in the docs' strip ("items can be small, like
// their actual size"), the row reaching the Stage's two edges, drifting
// slowly from its start to its end and taking a grab, a drag, and a throw,
// as the docs' strip does (`useDriftStrip`). No picture in it is draggable
// on its own: the browser's drag of an image took the press from the grab
// ("i should be able to gesture grab and drag and fling").
// Laid out by `.stg-strip` in src/stage.css.

export function ClipsStrip() {
  return <Strip all={CLIPS} />
}

/** Anthropic.com's: the studio's clips of that work, and three stills. */
export function AnthropicStrip() {
  return <Strip all={ANTHROPIC_MEDIA} />
}

function Strip({ all }: { all: Array<StripItem> }) {
  const { strip, items } = useDriftStrip(all, ".stg-view")
  return (
    <ul
      ref={strip}
      aria-label="Clips of the finished site"
      className="stg-strip"
    >
      {items.map((item) =>
        "id" in item ? (
          <Tile key={item.id} {...item} />
        ) : (
          // A still, from the studio's image host, which sizes it by `w`.
          <li
            key={item.src}
            className="stg-clip"
            style={{ aspectRatio: item.ratio, background: item.tone }}
          >
            <img
              src={`${item.src}?w=1280&auto=format`}
              alt={item.label}
              draggable={false}
            />
          </li>
        )
      )}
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
      <img src={still(id)} alt="" aria-hidden draggable={false} />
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
        <img src={animated(id)} alt={label} draggable={false} />
      )}
    </li>
  )
}
