import { useEffect, useRef, useState } from "react"
import { CLIPS, animated, still, stream } from "@/components/work/claude/media"
import type { Clip } from "@/components/work/claude/media"

// The studio's clips of the finished site, all at once in the Stage as a
// bento (Leo, 2026-12-09: "show the overview images in a bento or masonry
// in 1st slide/segment"): three rows that share the Stage's height, each
// clip as wide in its row as its shape asks, cropped a little to fit.
// Laid out by `.stg-clips` in src/stage.css.

// Which clips share a row, by their place in `CLIPS`.
const ROWS = [
  [4, 0],
  [1, 2, 5],
  [6, 3],
]

export function ClipsBento() {
  return (
    <div className="stg-clips">
      {ROWS.map((row) => (
        <div
          key={row.join()}
          // A row of wider clips is shorter.
          style={{
            flexGrow: 1 / row.reduce((sum, i) => sum + CLIPS[i].ratio, 0),
          }}
        >
          {row.map((i) => (
            <Tile key={CLIPS[i].id} {...CLIPS[i]} />
          ))}
        </div>
      ))}
    </div>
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
      style={{
        flexGrow: ratio,
        background: tone,
      }}
    >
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
    </div>
  )
}
