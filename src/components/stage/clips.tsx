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
            // (Its place among the seven, for the order they come in.)
            <Tile
              key={CLIPS[i].id}
              {...CLIPS[i]}
              nth={ROWS.flat().indexOf(i)}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/** One clip: its poster in its own color's tile, then the clip over it. */
// How each clip comes onto the Stage: how long after the first it sets off,
// how far it is turned, and how far off its line (`stg-in` in
// src/stage.css). Uneven on purpose.
const ARRIVE = [
  { "--w": "0ms", "--r": "1.8deg", "--dy": "10px" },
  { "--w": "60ms", "--r": "-2.4deg", "--dy": "-8px" },
  { "--w": "105ms", "--r": "2.8deg", "--dy": "14px" },
  { "--w": "180ms", "--r": "-1.4deg", "--dy": "-12px" },
  { "--w": "220ms", "--r": "2.2deg", "--dy": "6px" },
  { "--w": "290ms", "--r": "-2.9deg", "--dy": "-6px" },
  { "--w": "335ms", "--r": "1.5deg", "--dy": "12px" },
]

function Tile({ id, ratio, label, tone, nth }: Clip & { nth: number }) {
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
      style={
        {
          flexGrow: ratio,
          background: tone,
          ...ARRIVE[nth % ARRIVE.length],
        }
      }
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
