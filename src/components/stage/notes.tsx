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
type Side = "left" | "right"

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
  // Where the notes are: each in the gutter nearer what it is about, at
  // that thing's height, in the order those things come down the part, so
  // the arrows are short and do not cross (Leo, 2026-12-13: "maybe it's
  // overlap AND reposition so the arrows and lines dont break and scramble
  // like this"). Until it is worked out a note is in the gutter it names,
  // or by turns left and right, stacked.
  const [place, setPlace] = useState<{
    sides: Array<Side>
    tops: Array<number | null>
    /** In rows over and under the part: a note's place along its row. */
    orders?: Array<number>
  } | null>(null)
  const sides = useMemo(
    () =>
      pins.map(
        (pin, i) => place?.sides[i] ?? pin.side ?? (i % 2 ? "right" : "left")
      ),
    [pins, place]
  )
  useLayoutEffect(() => {
    const el = root.current
    const inner = body.current
    if (!el || !inner || !pins.length) return
    let last = ""
    let placed = ""
    // The notes are placed while the part settles (its figure is loaded
    // late, and a note's height follows its gutter), and again after a
    // resize; after that they never move, whatever the demo opens.
    let until = performance.now() + 3000
    let fixed: Array<Side> | null = null
    const cardOf = (i: number) => el.querySelector(`[data-note="${i}"]`)
    const arrange = () => {
      const ground = el.getBoundingClientRect()
      const frame = inner.getBoundingClientRect()
      const cards = pins.map((_, i) => cardOf(i)?.getBoundingClientRect())
      const lists = [...el.querySelectorAll(".stg-notes")].map((list) =>
        list.getBoundingClientRect()
      )
      // On a phone the notes are a list under the part: nothing to place.
      if (lists.every((list) => list.top >= frame.bottom - 1)) {
        if (placed !== "") {
          placed = ""
          setPlace(null)
        }
        return
      }
      const marks = pins.map((pin) => target(inner, pin.on))
      // On a smaller Stage the notes are two rows, one over the part and
      // one under it (Leo, 2026-12-13, of four arrangements he was shown:
      // "c makes the most sense for smaller screensizes"): a note is in
      // the row nearer its part, along it in the order the parts run
      // across, and nothing covers the preview. `left` is the row over.
      const rows =
        getComputedStyle(el).getPropertyValue("--rows").trim() === "1"
      if (rows) {
        // A note whose part is not on the page yet (a panel the demo has
        // still to open) is placed by its turn, and the rows are laid out
        // all the same: left waiting, the notes kept the places they had
        // in the gutters and lay across the preview, one over another.
        const mid = (frame.top + frame.bottom) / 2
        const y = (i: number) => {
          const t = marks[i]
          return t ? (t.top + t.bottom) / 2 : mid + (i % 2 ? 1 : -1)
        }
        const x = (i: number) => {
          const t = marks[i]
          return t ? (t.left + t.right) / 2 : frame.left + i
        }
        const most = Math.ceil(pins.length / 2)
        const count = { left: 0, right: 0 }
        const next: Array<Side> = pins.map(() => "left")
        pins
          .map((_, i) => i)
          .sort((p, q) => Math.abs(y(q) - mid) - Math.abs(y(p) - mid))
          .forEach((i) => {
            let side: Side = y(i) < mid ? "left" : "right"
            if (count[side] >= most) side = side === "left" ? "right" : "left"
            next[i] = side
            count[side]++
          })
        const across = pins.map((_, i) => i).sort((p, q) => x(p) - x(q))
        const orders = pins.map((_, i) => across.indexOf(i))
        const key = "rows|" + next.join() + "|" + orders.join()
        if (key === placed) return
        placed = key
        setPlace({ sides: next, tops: pins.map(() => null), orders })
        return
      }
      // A gutter each: the one a note names, else the one nearer its part,
      // neither holding more than its share.
      if (!fixed && marks.every(Boolean)) {
        const most = Math.max(3, Math.ceil(pins.length / 2))
        const count = { left: 0, right: 0 }
        const next: Array<Side | null> = pins.map((pin) => pin.side ?? null)
        next.forEach((side) => side && count[side]++)
        const middle = (frame.left + frame.right) / 2
        const off = (i: number) => {
          const t = marks[i]!
          return (t.left + t.right) / 2 - middle
        }
        pins
          .map((_, i) => i)
          .filter((i) => !next[i])
          .sort((x, y) => Math.abs(off(y)) - Math.abs(off(x)))
          .forEach((i) => {
            let side: Side = off(i) < 0 ? "left" : "right"
            if (count[side] >= most) side = side === "left" ? "right" : "left"
            next[i] = side
            count[side]++
          })
        fixed = next as Array<Side>
      }
      const now = fixed ?? sides
      // The room over and under the part is the notes' too (Leo: "or use
      // the top and bottom spaces too"): a gutter's first and last notes
      // go out into it where their parts are near the part's top or foot,
      // so less of the preview is under a note.
      const view = el.closest(".stg-view")?.getBoundingClientRect()
      const bar = el
        .closest(".stg-box")
        ?.querySelector(".stg-line")
        ?.getBoundingClientRect()
      const part = el.closest(".stg-part")?.getBoundingClientRect()
      const roof = Math.max(view?.top ?? -Infinity, part?.top ?? -Infinity)
      const foot = Math.min(
        view?.bottom ?? Infinity,
        part?.bottom ?? Infinity,
        bar ? bar.top - 12 : Infinity
      )
      const over = view ? Math.max(0, ground.top - roof - 8) : 0
      const under = view ? Math.max(0, foot - ground.bottom - 8) : 0
      const tops: Array<number | null> = pins.map(() => null)
      for (const side of ["left", "right"] as const) {
        const mine = pins
          .map((_, i) => i)
          .filter((i) => now[i] === side && cards[i])
        const want = (i: number) => {
          const t = marks[i]
          const c = cards[i]!
          if (!t) return Infinity
          const tt = Math.max(t.top, frame.top)
          const tb = Math.min(t.bottom, frame.bottom)
          return (tt + tb) / 2 - ground.top - Math.min(c.height / 2, 24)
        }
        mine.sort((x, y) => want(x) - want(y) || x - y)
        const gap = 8
        let at = -over
        const set: Array<number> = []
        mine.forEach((i, n) => {
          const h = cards[i]!.height
          let w = want(i)
          if (n === 0 && w < h * 0.75) w = -over
          if (n === mine.length - 1 && n > 0 && w + h * 0.75 > ground.height)
            w = ground.height + under - h
          const top = Math.max(Number.isFinite(w) ? w : at, at)
          set[n] = top
          at = top + cards[i]!.height + gap
        })
        // Pushed back up where the column ran past the part's foot.
        let floor = ground.height + under
        for (let n = mine.length - 1; n >= 0; n--) {
          const h = cards[mine[n]]!.height
          set[n] = Math.max(-over, Math.min(set[n], floor - h))
          floor = set[n] - gap
        }
        at = -over
        mine.forEach((i, n) => {
          set[n] = Math.max(set[n], at)
          at = set[n] + cards[i]!.height + gap
          tops[i] = Math.round(set[n])
        })
      }
      const key = now.join() + "|" + tops.join()
      if (key === placed) return
      placed = key
      setPlace({ sides: now, tops })
    }
    const measure = () => {
      if (performance.now() < until) arrange()
      const ground = el.getBoundingClientRect()
      const frame = inner.getBoundingClientRect()
      const cards = pins.map((_, i) => cardOf(i)?.getBoundingClientRect())
      const next: Array<Line> = pins.map((pin, i) => {
        const c = cards[i]
        const t = target(inner, pin.on)
        if (!c || !t) return null
        if (!c.width) return null
        // A note in a row over or under the part: straight down or up to
        // its part, from the edge that faces it.
        const above = c.bottom <= frame.top + 2
        if (above || c.top >= frame.bottom - 2) {
          const tl = Math.max(t.left, frame.left)
          const tr = Math.min(t.right, frame.right)
          const tt = Math.max(t.top, frame.top)
          const tb = Math.min(t.bottom, frame.bottom)
          if (tr - tl < 3 || tb - tt < 3) return null
          const pad = Math.min(14, (tr - tl) / 2)
          const cx0 = (c.left + c.right) / 2
          const x2 = Math.max(tl + pad, Math.min(tr - pad, cx0)) - ground.left
          const x1 =
            Math.max(c.left + 16, Math.min(c.right - 16, x2 + ground.left)) -
            ground.left
          const y1 = (above ? c.bottom + 4 : c.top - 4) - ground.top
          const inset = Math.min(10, (tb - tt) / 2)
          const y2 = (above ? tt + inset : tb - inset) - ground.top
          const len = Math.hypot(x2 - x1, y2 - y1) || 1
          const bow = Math.min(24, len * 0.14) * (i % 2 ? 1 : -1)
          const mx = (x1 + x2) / 2 - ((y2 - y1) / len) * bow
          const my = (y1 + y2) / 2 + ((x2 - x1) / len) * bow
          const r = (n: number) => n.toFixed(1)
          return {
            d: `M${r(x1)} ${r(y1)}Q${r(mx)} ${r(my)} ${r(x2)} ${r(y2)}`,
          }
        }
        const left = c.left < (frame.left + frame.right) / 2
        // From the note's inner edge to just inside what it is about,
        // kept to the part of it the figure shows and no note covers.
        const x1 = (left ? c.right + 4 : c.left - 4) - ground.left
        const tt = Math.max(t.top, frame.top)
        const tb = Math.min(t.bottom, frame.bottom)
        // It leaves the note at its part's height where it can.
        const y1 =
          Math.max(c.top + 14, Math.min(c.bottom - 14, (tt + tb) / 2)) -
          ground.top
        let tl = Math.max(t.left, frame.left)
        let tr = Math.min(t.right, frame.right)
        for (const other of cards) {
          if (!other || other.bottom < tt || other.top > tb) continue
          if (other.left < (frame.left + frame.right) / 2)
            tl = Math.max(tl, other.right + 6)
          else tr = Math.min(tr, other.left - 6)
        }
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
    // then.
    // (Only while it is on screen in a tab that is showing.)
    let seen = true
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
    })
    sight.observe(el)
    const timer = window.setInterval(() => {
      if (seen && !document.hidden) measure()
    }, 240)
    const watch = new ResizeObserver(() => {
      until = performance.now() + 900
      measure()
    })
    watch.observe(el)
    return () => {
      window.clearInterval(timer)
      sight.disconnect()
      watch.disconnect()
    }
    // `sides` is only the stand-in until the gutters are worked out here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pins])
  const column = (side: Side) => (
    <ol className="stg-notes" data-side={side}>
      {pins.map((pin, i) =>
        sides[i] === side ? (
          <li
            key={i}
            className="stg-note"
            data-note={i}
            data-placed={place?.tops[i] != null ? "" : undefined}
            style={
              place?.tops[i] != null
                ? ({ "--top": `${place.tops[i]}px` } as React.CSSProperties)
                : place?.orders
                  ? { order: place.orders[i] }
                  : undefined
            }
            title={pin.text}
          >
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
