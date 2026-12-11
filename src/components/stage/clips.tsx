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
import { useRaise } from "@/components/stage/raise"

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

/**
 * The row's items in columns, for a masonry that scrolls sideways (Leo,
 * 2026-12-11: "overview hscroll should become bento/masonry hscroll,
 * should be same way we display many 'items'"): a column is two items
 * stacked wherever the two come out wide enough together, and one alone
 * only where they would not (a tall one). Nothing is cropped: a column of
 * two is as wide as makes their two heights fill it. No item is as tall as
 * the row (the same day: "none should take up the whole height"; for a
 * few hours a column was one item at the row's whole height and then two
 * stacked, by turns): one alone is shorter than the row and set against
 * its top or its foot, by turns (`data-solo`). Takes the items' shapes
 * (width over height) and returns runs of indexes.
 */
export function columns(ratios: Array<number>) {
  const cols: Array<Array<number>> = []
  for (let i = 0; i < ratios.length; i++) {
    const next = ratios.at(i + 1)
    // Two stacked share a width: as a column they are this wide for
    // their height.
    const both = next ? 1 / (1 / ratios[i] + 1 / next) : 0
    if (both >= 0.45) {
      cols.push([i, i + 1])
      i++
    } else cols.push([i])
  }
  return cols
}

function Strip({ all }: { all: Array<StripItem> }) {
  const { strip, items } = useDriftStrip(all, ".stg-view")
  useRaise(strip, ".stg-clip")
  const cols = columns(items.map((item) => item.ratio))
  return (
    <ul
      ref={strip}
      aria-label="Clips of the finished site"
      className="stg-strip stg-mason"
    >
      {cols.map((col, n) => (
        <li
          key={col[0]}
          className="stg-mason-col"
          data-solo={col.length > 1 ? undefined : n % 2 ? "down" : "up"}
          style={{
            aspectRatio:
              1 / col.reduce((sum, i) => sum + 1 / items[i].ratio, 0),
          }}
        >
          {col.map((i) => {
            const item = items[i]
            return "id" in item ? (
              <Tile key={item.id} {...item} />
            ) : (
              // A still, from the studio's image host, which sizes it by
              // `w`.
              <div
                key={item.src}
                className="stg-clip"
                tabIndex={-1}
                style={{ flexGrow: 100 / item.ratio, background: item.tone }}
              >
                <img
                  src={`${item.src}?w=1280&auto=format`}
                  alt={item.label}
                  draggable={false}
                />
              </div>
            )
          })}
        </li>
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
    <div
      className="stg-clip"
      tabIndex={-1}
      style={{ flexGrow: 100 / ratio, background: tone }}
    >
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
    </div>
  )
}
