import { useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  NoteSinkProvider,
  useNoteSink,
} from "@/components/work/claude/note-sink"
import type { Pin } from "@/components/work/claude/note-sink"

// The Stage's annotations, one kind for everything on it (Leo, 2026-12-10:
// "dont animate any annotations anymore just have them in stage gutters
// with arrows, this goes for all of them, they should all be the same too…
// just 1 across the board, should feel like figjam or tldraw"): a part's
// notes are all there at once, each a sticky note in one of the Stage's two
// gutters with one arrow, an arc, to what it is about. Nothing is typed,
// nothing comes and goes with the demo cursor, and nothing is shaded. A
// part hands its notes over through the note sink (`pins`): a figure's
// demo cursor does for its steps' notes, and a bento does for its own.
// Styles: `.stg-ann*`, `.stg-note`, and `.stg-ink` in src/stage.css.

type Line = { d: string } | null

/** Something to point at: showing, and not a scene laid out only for its
    size. */
function target(body: HTMLElement, on: string) {
  for (const el of body.querySelectorAll(on)) {
    if (el.closest("[data-sizer]")) continue
    const box = el.getBoundingClientRect()
    if (box.width > 3 && box.height > 3) return box
  }
  return null
}

export function Annotated({
  on,
  children,
}: {
  /** Whether this part has notes: its layout is the gutters' from the
      first frame, before the notes themselves are handed over. */
  on: boolean
  children: React.ReactNode
}) {
  const outer = useNoteSink()
  const [pins, setPins] = useState<Array<Pin>>([])
  const sink = useMemo(
    () => (outer ? { ...outer, pins: setPins } : null),
    [outer]
  )
  const root = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<Array<Line>>([])
  // A note is in the gutter it names, or by turns left and right.
  const sides = useMemo(
    () => pins.map((pin, i) => pin.side ?? (i % 2 ? "right" : "left")),
    [pins]
  )
  useLayoutEffect(() => {
    const el = root.current
    const inner = body.current
    if (!el || !inner || !pins.length) return
    let last = ""
    const measure = () => {
      const ground = el.getBoundingClientRect()
      const frame = inner.getBoundingClientRect()
      const next: Array<Line> = pins.map((pin, i) => {
        const card = el.querySelector(`[data-note="${i}"]`)
        const t = target(inner, pin.on)
        if (!card || !t) return null
        const c = card.getBoundingClientRect()
        if (!c.width) return null
        const left = c.left < frame.left
        // From the note's inner edge to just inside what it is about,
        // kept to the part of it the figure shows.
        const x1 = (left ? c.right + 4 : c.left - 4) - ground.left
        const y1 = c.top + Math.min(c.height / 2, 24) - ground.top
        const tl = Math.max(t.left, frame.left)
        const tr = Math.min(t.right, frame.right)
        const tt = Math.max(t.top, frame.top)
        const tb = Math.min(t.bottom, frame.bottom)
        if (tr - tl < 3 || tb - tt < 3) return null
        const inset = Math.min(14, (tr - tl) / 2)
        const x2 = (left ? tl + inset : tr - inset) - ground.left
        const y2 = (tt + tb) / 2 - ground.top
        // One smooth arc, as tldraw draws an arrow, bowing a little.
        const len = Math.hypot(x2 - x1, y2 - y1) || 1
        const bow = Math.min(30, len * 0.15) * (i % 2 ? 1 : -1)
        const cx = (x1 + x2) / 2 - ((y2 - y1) / len) * bow
        const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bow
        const r = (n: number) => n.toFixed(1)
        return {
          d: `M${r(x1)} ${r(y1)}Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}`,
        }
      })
      const key = next.map((line) => line?.d ?? "-").join("|")
      if (key === last) return
      last = key
      setLines(next)
    }
    measure()
    // What a note is about moves under it as the demo plays (a panel
    // opens, a list scrolls), so the arrows are looked at again now and
    // then; the notes themselves never move.
    const timer = window.setInterval(measure, 240)
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => {
      window.clearInterval(timer)
      watch.disconnect()
    }
  }, [pins])
  const column = (side: "left" | "right") => (
    <ol className="stg-notes" data-side={side}>
      {pins.map((pin, i) =>
        sides[i] === side ? (
          <li key={i} className="stg-note" data-note={i} title={pin.text}>
            <b>
              {pin.mark && <i>{pin.mark}</i>}
              {pin.title}
            </b>
            <span>{pin.text}</span>
          </li>
        ) : null
      )}
    </ol>
  )
  return (
    <div ref={root} className="stg-ann" data-has={on ? "" : undefined}>
      {on && column("left")}
      <div ref={body} className="stg-ann-body">
        <NoteSinkProvider value={sink}>{children}</NoteSinkProvider>
      </div>
      {on && column("right")}
      {on && (
        <svg className="stg-ink" aria-hidden>
          <defs>
            <marker
              id="stg-ink-head"
              viewBox="0 0 12 12"
              refX="9.5"
              refY="6"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M2 1.5 10 6 2 10.5" />
            </marker>
          </defs>
          {lines.map(
            (line, i) =>
              line && <path key={i} d={line.d} markerEnd="url(#stg-ink-head)" />
          )}
        </svg>
      )}
    </div>
  )
}
