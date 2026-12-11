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
 * should be same way we display many 'items'"): every column is two items
 * stacked, filling the row's height between them, so no item is as tall
 * as the row and no column leaves room over or under it (the same day:
 * "none should take up the whole height", then, of lone items set short
 * against the top or the foot, "but there shouldnt be gaps either").
 * Nothing is cropped: a column is as wide as makes its items' heights
 * fill it. With an odd number, one column is three: the three in a row
 * that come out widest together. Takes the items' shapes (width over
 * height) and returns runs of indexes.
 */
export function columns(ratios: Array<number>) {
  // How wide a stack of these is for its height.
  const wide = (from: number, count: number) =>
    1 / ratios.slice(from, from + count).reduce((sum, r) => sum + 1 / r, 0)
  let three = -1
  if (ratios.length % 2 && ratios.length >= 3)
    for (let i = 0; i + 3 <= ratios.length; i += 2)
      if (three < 0 || wide(i, 3) > wide(three, 3)) three = i
  const cols: Array<Array<number>> = []
  for (let i = 0; i < ratios.length;) {
    const count = Math.min(i === three ? 3 : 2, ratios.length - i)
    cols.push(Array.from({ length: count }, (_, k) => i + k))
    i += count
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
      {cols.map((col) => (
        <li
          key={col[0]}
          className="stg-mason-col"
          // As wide as makes its clips fill the row's height at their own
          // shapes, the gaps between them counted, so none is cropped
          // (Leo, 2026-12-11: "dont unecessarily over crop").
          style={{
            width: `calc((var(--clip-h) - ${(col.length - 1) * 12}px) * ${
              1 / col.reduce((sum, i) => sum + 1 / items[i].ratio, 0)
            })`,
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
