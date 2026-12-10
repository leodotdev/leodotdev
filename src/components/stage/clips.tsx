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

// A press on a clip brings it up (Leo, 2026-12-10: "clicking an overview
// hscroll item should bounce that one bigger to the middle (to preview
// size) and scrolling away resizes nicely fluidly back to orginal size in
// line"): it springs up to the Stage's height, or as wide as the row has
// room for, as the row brings it to its middle, the clips after it moving
// over; from there its size follows the row's scroll, so scrolling it away
// sends it back into line. One clip is up at a
// time; a press on it sends it back. It has the keyboard's focus while it
// is up, which is what holds the row's drift (`useDriftStrip`). How large
// it is is one number on the clip, `--grow`, from 0 to 1 and a little past
// on the bounce; `.stg-clip` in src/stage.css turns it into a height.
export function useGrow(
  strip: React.RefObject<HTMLUListElement | null>,
  /** What in the row is brought up; nothing is where this is null. */
  pick: string | null = ".stg-clip"
) {
  useEffect(() => {
    const row = strip.current
    if (!row || !pick) return
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    let up: HTMLElement | null = null
    let frame = 0
    // Where the row rested with the clip up, once it has arrived.
    let anchor: number | null = null
    const set = (el: HTMLElement, grow: number) =>
      el.style.setProperty("--grow", grow.toFixed(4))
    // (Measured on screen: a slide in a list item of its own is not laid
    // out from the row.)
    const middle = (el: HTMLElement) => {
      const box = el.getBoundingClientRect()
      const ground = row.getBoundingClientRect()
      return (
        row.scrollLeft +
        box.left +
        box.width / 2 -
        (ground.left + ground.width / 2)
      )
    }
    const drop = (el: HTMLElement) => {
      el.style.removeProperty("--grow")
      el.style.removeProperty("--full")
      delete el.dataset.up
      if (document.activeElement === el) el.blur()
      if (up === el) up = null
    }
    // A spring from 0 to 1: about a tenth past, and back, in 0.6s.
    const spring = (t: number) =>
      1 - Math.exp(-7 * t) * Math.cos(9 * t) * (1 - t)
    const play = (
      el: HTMLElement,
      from: number,
      to: number,
      done: () => void
    ) => {
      cancelAnimationFrame(frame)
      anchor = null
      const start = performance.now()
      const scroll = row.scrollLeft
      const time = reduced ? 1 : to ? 620 : 260
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / time)
        const eased = to ? spring(t) : 1 - Math.pow(1 - t, 3)
        set(el, from + (to - from) * eased)
        // The row goes to wherever the clip's middle is now.
        if (to) {
          const glide = 1 - Math.pow(1 - t, 3)
          row.scrollLeft = scroll + (middle(el) - scroll) * glide
        }
        if (t < 1) frame = requestAnimationFrame(tick)
        else done()
      }
      frame = requestAnimationFrame(tick)
    }
    const raise = (el: HTMLElement) => {
      if (up && up !== el) drop(up)
      up = el
      el.dataset.up = ""
      // As tall as the Stage has, and no wider than the row has room for.
      const ratio = el.offsetWidth / el.offsetHeight
      // (Less whatever its list item has over it: a slide's name.)
      const over =
        (el.parentElement?.offsetHeight ?? el.offsetHeight) - el.offsetHeight
      const full = Math.min(
        row.clientHeight - 24 - (el.parentElement === row ? 0 : over),
        (row.clientWidth - 64) / ratio
      )
      el.style.setProperty("--full", `${Math.max(full, el.offsetHeight)}px`)
      el.focus({ preventScroll: true })
      play(el, 0, 1, () => {
        anchor = row.scrollLeft
      })
    }
    const lower = (el: HTMLElement) => {
      const from = parseFloat(el.style.getPropertyValue("--grow")) || 0
      play(el, from, 0, () => drop(el))
    }
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(pick)
      if (!el) return
      if (el === up) lower(el)
      else raise(el)
    }
    // Scrolled away, it goes back in line, on its own quick way down and
    // not by how far the row has gone (Leo, 2026-12-10: "scrolling away
    // should just put the hscroll item pack in line, not scroll based
    // scale back down, too distracting").
    const scrolled = () => {
      if (!up || anchor === null) return
      if (Math.abs(row.scrollLeft - anchor) > 48) lower(up)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return
      const el = (e.target as Element).closest<HTMLElement>(pick)
      if (!el || e.target !== el) return
      e.preventDefault()
      if (el === up) lower(el)
      else raise(el)
    }
    row.addEventListener("click", click)
    row.addEventListener("keydown", key)
    row.addEventListener("scroll", scrolled, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      row.removeEventListener("click", click)
      row.removeEventListener("keydown", key)
      row.removeEventListener("scroll", scrolled)
    }
  }, [strip, pick])
}

function Strip({ all }: { all: Array<StripItem> }) {
  const { strip, items } = useDriftStrip(all, ".stg-view")
  useGrow(strip)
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
            tabIndex={-1}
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
    <li
      className="stg-clip"
      tabIndex={-1}
      style={{ aspectRatio: ratio, background: tone }}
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
    </li>
  )
}
