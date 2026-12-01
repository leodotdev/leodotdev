import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ui/button"
import { isTap, stopWaves, wave, wavesOn } from "@/lib/wave"

type Toggle = {
  label: string
  onClick: (e: React.MouseEvent<HTMLElement>) => void
}

/**
 * How many rows each of the home page's sections starts with (Leo,
 * 2026-11-23: "for each section, show 3 listitems then show more").
 */
export const PAGE_SIZE = 3

/**
 * How long a list takes to open or close by `rows` rows: a longer list
 * takes longer, up to a limit, so its edge never has to hurry.
 */
const span = (rows: number, leaving: boolean) =>
  leaving ? Math.min(900, 520 + rows * 35) : Math.min(1200, 640 + rows * 50)

/** How a row comes into focus, and how long before the edge one lets go. */
const FOCUS = {
  time: 520,
  blur: 6,
  rise: 6,
  ease: "cubic-bezier(0.33, 1, 0.68, 1)",
}
const FADE = { time: 260, lead: 140 }

/**
 * The opening edge's curve: a spring with no bounce (critically damped).
 * It sets off gently, is quickest early, and takes most of its time
 * settling, so the rows further down are reached more and more slowly.
 */
const K = 6.5
const settle = (x: number) =>
  x <= 0
    ? 0
    : x >= 1
      ? 1
      : (1 - (1 + K * x) * Math.exp(-K * x)) / (1 - (1 + K) * Math.exp(-K))

/** The closing edge's: slow away, slow home (a cubic ease-in-out). */
const fold = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2

/** Where along its time a curve is `y` of the way (it only ever rises). */
function when(curve: (x: number) => number, y: number) {
  if (y <= 0) return 0
  if (y >= 1) return 1
  let low = 0
  let high = 1
  for (let n = 0; n < 24; n++) {
    const mid = (low + high) / 2
    if (curve(mid) < y) low = mid
    else high = mid
  }
  return (low + high) / 2
}

/**
 * A list opening or closing (Leo, 2026-12-01: "something more asmr", after
 * a week of rows springing down one by one with a bounce). It is one soft
 * motion: the list's bottom edge glides down or up on a single curve,
 * carrying the button and the sections under it, and cuts off what it has
 * not reached. Each row comes into focus as the edge passes it (from
 * clear, soft, and a few pixels up), so the rows resolve one after another
 * at the edge's own pace, the later ones more slowly. Closing, each row
 * goes soft just ahead of the edge coming back for it, the last first.
 *
 * `from` is the height a list sent back while still opening had got to,
 * and `seen` how far into focus each row was. Returns the animations, the
 * list's held at its end, to be cancelled once the list's real height is
 * the one it ended on.
 */
function glide(
  rows: Array<HTMLElement>,
  leaving: boolean,
  from: number,
  seen: Array<number>
) {
  const list = rows[0].parentElement
  if (!list) return null
  // Heights from the layout (offsets), which no animation moves.
  const bottom = (el: HTMLElement) => el.offsetTop + el.offsetHeight
  const before = rows[0].previousElementSibling
  const start =
    before instanceof HTMLElement ? bottom(before) : rows[0].offsetTop
  const full = list.getBoundingClientRect().height
  const extra = bottom(rows[rows.length - 1]) - start
  const rest = full - extra
  // How much of the extra rows is showing to begin with.
  const open = leaving ? Math.min(from, full) - rest : extra
  if (open <= 0) return null
  const time = span(rows.length, leaving)
  const curve = leaving ? fold : settle
  const steps = Math.ceil(time / 16)
  const frames = Array.from({ length: steps + 1 }, (_, n) => {
    const x = curve(n / steps)
    return { height: `${rest + open * (leaving ? 1 - x : x)}px` }
  })
  list.style.overflowY = "clip"
  const motion = list.animate(frames, { duration: time, fill: "forwards" })
  const soft = (much: number) => ({
    opacity: 1 - much,
    filter: `blur(${much * FOCUS.blur}px)`,
    translate: `0 ${-much * FOCUS.rise}px`,
  })
  const parts = rows.map((row, k) => {
    const top = row.offsetTop - start
    const size = row.offsetHeight
    if (leaving) {
      // Soft by the time the edge is on it, a little ahead of it.
      const reached = when(curve, 1 - Math.min(1, (top + size) / open)) * time
      return row.animate([soft(1 - seen[k]), soft(1)], {
        duration: FADE.time,
        delay: Math.max(0, reached - FADE.lead),
        easing: "ease-out",
        fill: "both",
      })
    }
    // In focus from when the edge has uncovered a third of it.
    const reached = when(curve, (top + size * 0.35) / open) * time
    return row.animate([soft(1), soft(0)], {
      duration: FOCUS.time,
      delay: reached,
      easing: FOCUS.ease,
      fill: "backwards",
    })
  })
  return { list, motion, parts }
}

/**
 * A list that starts with its first `pageSize` items and can be expanded to
 * all of them, then collapsed again. Put `sectionRef` on the section the list
 * sits in, spread `reveal(i)` on each row, and render
 * `<ShowMoreButton toggle={toggle} />` under the list.
 *
 * The list opens and closes in one soft motion (`glide`, above): its edge
 * glides, and the rows marked `[data-enter]` or `[data-leave]` come into
 * focus or go soft as it passes them. Under reduced motion the list simply
 * changes.
 */
export function useShowMore<T>(items: Array<T>, pageSize = PAGE_SIZE) {
  const [count, setCount] = useState(pageSize)
  const sectionRef = useRef<HTMLDivElement>(null)
  // The first of the rows just let in, and whether the extra rows are on
  // their way out.
  const [entered, setEntered] = useState<number | null>(null)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The list's motion (`glide`). It is started before the first frame the
  // rows are drawn in, and dropped once the list is at rest at the height
  // it ended on: opened, when the edge has settled (the rows finish coming
  // into focus by themselves); closed, when the rows that left are gone
  // from the list.
  const gliding = useRef<ReturnType<typeof glide>>(null)
  useLayoutEffect(() => {
    const rows = Array.from(
      sectionRef.current?.querySelectorAll<HTMLElement>(
        leaving ? "[data-leave]" : "[data-enter]"
      ) ?? []
    )
    // How far into focus each row is, read before the last motion goes.
    const seen = rows.map((row) => Number(getComputedStyle(row).opacity))
    const drop = (rowsToo: boolean) => {
      const was = gliding.current
      gliding.current = null
      if (!was) return Infinity
      const height = was.list.getBoundingClientRect().height
      was.motion.cancel()
      if (rowsToo) for (const part of was.parts) part.cancel()
      was.list.style.overflowY = ""
      return height
    }
    const from = drop(true)
    if (!rows.length || (entered === null && !leaving)) return
    const now = glide(rows, leaving, from, seen)
    gliding.current = now
    if (now && !leaving)
      now.motion.finished.then(
        () => gliding.current === now && drop(false),
        () => {}
      )
  }, [entered, leaving])
  useEffect(
    () => () => {
      gliding.current?.motion.cancel()
      for (const part of gliding.current?.parts ?? []) part.cancel()
    },
    []
  )

  const show = (next: number, e: React.MouseEvent<HTMLElement>) => {
    if (leaving) return
    const plain = () =>
      flushSync(() => {
        setEntered(null)
        setCount(next)
      })
    // On touch, with waves on, the tap plays the wave: it leaves the button
    // and carries the list to its new length, and the rows do not also come
    // in one by one. With a mouse the wave is hover-only (the button's own
    // hover wave is ended first: its snapshot would otherwise sit where the
    // button used to be), so the rows make the change themselves.
    if (isTap(e) && wavesOn()) {
      wave(sectionRef.current, plain, {
        source: e.currentTarget,
        focus: e.nativeEvent,
      })
      return
    }
    stopWaves(e.currentTarget)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return plain()
    if (next > count) {
      setEntered(count)
      setCount(next)
      return
    }
    // The list closes over its extra rows, then is its first page again.
    setLeaving(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => {
        setLeaving(false)
        setEntered(null)
        setCount(next)
      },
      span(count - next, true)
    )
  }

  /** Marks the rows coming or going, for `glide` to find. */
  const reveal = (i: number) =>
    leaving && i >= pageSize
      ? { "data-leave": "" }
      : entered !== null && i >= entered
        ? { "data-enter": "" }
        : {}

  const hasMore = count < items.length
  const toggle: Toggle | null = hasMore
    ? { label: "Show more", onClick: (e) => show(items.length, e) }
    : count > pageSize
      ? { label: "Show less", onClick: (e) => show(pageSize, e) }
      : null

  return { sectionRef, visible: items.slice(0, count), toggle, reveal }
}

/** The button under an expandable list; nothing when the list fits its page. */
export function ShowMoreButton({ toggle }: { toggle: Toggle | null }) {
  if (!toggle) return null
  return (
    <div className="flex justify-center px-6 pt-8 md:px-12">
      <Button variant="pill" data-wave-manual onClick={toggle.onClick}>
        {toggle.label}
      </Button>
    </div>
  )
}
