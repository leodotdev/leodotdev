import { flushSync } from "react-dom"
import { linger, wave } from "@/lib/wave"
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type { DemoStep } from "@/components/work/claude/demo-cursor"
import {
  TbChevronLeft,
  TbChevronRight,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
} from "react-icons/tb"
import type { StagePart, StageProject } from "@/components/stage/types"
import { FreeScroll } from "@/components/work/nested-scroll"
import { NoteSinkProvider } from "@/components/work/claude/note-sink"
import { Annotated } from "@/components/stage/notes"
import { FlatProvider } from "@/components/work/claude/parts"
import { ThemeProvider, usePreviewTheme } from "@/components/work/claude/ui"
import { notify } from "@/components/ui/toast"
import { LIVE } from "@/components/work/thread/demo"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * The Stage (Leo, 2026-12-09, from his sketch: "the 'Stage' on the right
 * should be where all figs go, text underneath. removed project tab layout,
 * more a detailed slide show"): one box that plays a project as a timeline
 * of segments. In it: what the segment shows, live, with its demo cursor;
 * at its top left a way between the things a segment has more than one of,
 * at its top right the figures' theme dots; along its foot the timeline, a
 * bar to a segment, and back and next. Under it a caption, then the
 * segment's title and its paragraphs, which is where the project is told.
 *
 * No notes, annotations, or highlights here: the demo cursors play quiet
 * (`quiet` on the note sink) and the paragraphs carry their story. Except
 * in a project that keeps them (`notes` on a `StageProject`; Leo,
 * 2026-12-09, of the Sticker Tool: "keep annotations and highlights
 * within the stage for this one"): there the cursor stops for its notes,
 * drawn as cards on the figure, inside the Stage (`cards` on the sink).
 *
 * A rough first pass, at /stage. Styled by `.stg-*` in src/stage.css.
 */
/**
 * Keeps a bar's name inside the Stage: the name is centered over its bar,
 * and over the first or last bars of a narrow Stage it ran past the Stage's
 * side, which clips it. Its width is measured off screen, in its own type.
 */
function keepTip(e: { currentTarget: HTMLElement }) {
  const bar = e.currentTarget
  const box = bar.closest(".stg-box")
  if (!box) return
  const probe = document.createElement("span")
  probe.textContent = bar.dataset.name ?? ""
  probe.style.cssText =
    "position:absolute;visibility:hidden;white-space:nowrap;padding:0 10px;font:12px/17px var(--font-mono)"
  bar.appendChild(probe)
  const half = probe.getBoundingClientRect().width / 2
  probe.remove()
  const at = bar.getBoundingClientRect()
  const mid = at.left + at.width / 2
  const room = box.getBoundingClientRect()
  const air = 12
  const over =
    Math.max(0, room.left + air - (mid - half)) -
    Math.max(0, mid + half - (room.right - air))
  bar.style.setProperty("--tip-x", `${Math.round(over)}px`)
}

/**
 * How far the Stage's contents are pulled aside by a push toward another
 * segment, -1 to 1 (Leo, 2026-12-11: "items bento groups (maybe items each
 * move a bit on their own) and previews should pull left and right if i
 * hscroll left or right, add an arch or a fan so they're being swiped away
 * at slight curvature downward"): `--pull` and its square, `--drop`, on the
 * Stage's box, which `.stg-box[data-pull]` in src/stage.css draws from. It
 * follows the push with no easing, and springs back when let go.
 */
const pulls = new WeakMap<HTMLElement, number>()
function pull(box: HTMLElement, by: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  window.clearTimeout(pulls.get(box))
  const p = Math.max(-1, Math.min(1, by))
  box.style.setProperty("--pull", p.toFixed(3))
  box.style.setProperty("--drop", (p * p).toFixed(3))
  box.dataset.pull = "on"
}
/**
 * The push went through: what is on the Stage is swiped off along its arc,
 * and the next segment then comes in on the wave, already in its place
 * (Leo, 2026-12-11: "maybe the item/group/preview swipes away, and then
 * wave effect w/ next segment (meaning the next item/group/preview doesnt
 * need to swipe in)"). Returns how long the swipe takes; the Stage clears
 * it as the segment changes (`landed`).
 */
function throwOut(box: HTMLElement, by: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0
  window.clearTimeout(pulls.get(box))
  box.style.setProperty("--pull", String(by))
  box.style.setProperty("--drop", "1")
  box.dataset.pull = "out"
  return 240
}
function landed(box: HTMLElement) {
  window.clearTimeout(pulls.get(box))
  delete box.dataset.pull
  box.style.removeProperty("--pull")
  box.style.removeProperty("--drop")
}
function letGo(box: HTMLElement) {
  if (!box.dataset.pull) return
  window.clearTimeout(pulls.get(box))
  box.style.setProperty("--pull", "0")
  box.style.setProperty("--drop", "0")
  box.dataset.pull = "back"
  pulls.set(
    box,
    window.setTimeout(() => {
      delete box.dataset.pull
      box.style.removeProperty("--pull")
      box.style.removeProperty("--drop")
    }, 700)
  )
}

export function Stage({ project }: { project: StageProject }) {
  const { segments } = project
  // Where the presentation is: the segment, and which of its parts.
  const [pos, setPos] = useState({ at: 0, pick: 0 })
  const segment = segments[pos.at]
  const { at } = pos
  const pick = Math.min(pos.pick, segment.parts.length - 1)
  const part = segment.parts[pick]

  // The presentation plays through on its own, as a video does (Leo,
  // 2026-12-09: "play through the entire presentation"): each part shows
  // for its time, then the next, then the next segment's first, to the end
  // of the project. The timeline's bar for the segment fills as it goes,
  // written in the frame itself. It waits while the visitor's pointer is in
  // the Stage's view or they have clicked in to scroll, while the page is
  // hidden or the Stage is off screen, and it does not play at all under
  // reduced motion.
  const spent = useRef(0)
  // Where the part's demo cursor is in its steps, once it has said.
  const cursor = useRef<{ at: number; of: number; end: boolean } | null>(null)
  const line = useRef<HTMLOListElement>(null)
  const over = useRef(false)
  // Paused by the button beside the arrows: the timeline holds and the
  // demo cursor leaves until it is pressed again. Something that moves on
  // its own for this long needs a way to stop it that is not a pointer.
  const [paused, setPaused] = useState(false)
  const held = useRef(paused)
  useEffect(() => {
    held.current = paused
  }, [paused])
  // Keyboard focus in the view holds the timeline as the pointer does.
  const focused = useRef(false)
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  // A change of what is on the Stage, to another segment or another part
  // of this one, played on or picked, is carried by the site's wave over
  // the Stage, from the segment's bar or the part's name (Leo, 2026-12-09:
  // "going from segment to segment should do the wave effect on the
  // stage"; then for half a day the figures flew out to the left and in
  // from the right on a spring, until "bring back wave effect between
  // transitions in the stage and remove all the fig and bento transitions,
  // didnt work too slow and distracting"). With waves off it simply
  // changes.
  //
  // Only a change of segment, since that evening: a segment's parts are
  // all in the one preview, one under another, and going to another of
  // them is the preview scrolling to it and the demo cursor taking it up
  // there ("these should all be in the same 1 preview below in the stage,
  // and instead of clicking on them wave effecting to a new fig, instead
  // the demo cursor should advance to showcasing that component in the
  // preview, sometimes means scrolling to it", then "this should be the
  // same pattern everywhere").
  const move = (next: { at: number; pick: number }) => {
    if (!box || next.at === at) return setPos(next)
    // The wave leaves its outline on the Stage's edge, clearing slowly, as
    // a list row's does (Leo, 2026-12-10: "the stage should have the
    // lingering border wave effect just like list items").
    void wave(box, () => flushSync(() => setPos(next)), {
      source: line.current?.children[next.at] ?? box,
      ...linger(),
    })
  }
  const mover = useRef(move)
  useEffect(() => {
    mover.current = move
  })
  const go = (to: number, toPick = 0) => {
    spent.current = 0
    move({ at: Math.max(0, Math.min(segments.length - 1, to)), pick: toPick })
  }
  // On a touch screen a quick swipe sideways over the Stage goes to the
  // next segment or the one before (Leo, 2026-12-11, of ways to make it
  // work more like stories: "5"). Only a swipe that scrolled nothing: one
  // that moved a row, a preview, or the page was a scroll, and a row at
  // its end hands the next swipe on to the next segment. Not from a
  // control that is itself dragged. Up and down are the page's own scroll
  // on a phone, so they do not change the project.
  // (A segment swiped away is cleared as the next takes its place, in the
  // same commit, so the wave's picture of the next has it at rest.)
  useLayoutEffect(() => {
    if (box) landed(box)
  }, [box, at])
  const swipe = useRef((_by: number) => {})
  useEffect(() => {
    swipe.current = (by) => {
      if (!box) return
      // (Nothing that way: what was pulled springs back.)
      if (at + by < 0 || at + by >= segments.length) return letGo(box)
      const was = box.querySelector(".stg-part")
      const to = at + by
      window.setTimeout(() => go(to), throwOut(box, by))
      if (by > 0) return
      // Going back, a segment that is a row is taken up at its end, where
      // the way back into it starts: once the segment is there (the wave
      // swaps it in a few frames on), its row is put at its far end.
      // (Kept there for a moment, since the row grows as its pictures
      // take their sizes, unless the visitor moves it first.)
      const until = performance.now() + 2000
      let own = false
      const mine = () => {
        own = true
      }
      const stop = () => {
        box.removeEventListener("wheel", mine)
        box.removeEventListener("touchstart", mine)
        box.removeEventListener("pointerdown", mine)
      }
      const seek = () => {
        if (own || performance.now() > until) return stop()
        const now = box.querySelector(".stg-part")
        if (now && now !== was) {
          const row = [
            ...box.querySelectorAll<HTMLElement>(".stg-strip, .stg-part"),
          ].find((el) => el.scrollWidth - el.clientWidth > 1)
          if (row) row.scrollLeft = row.scrollWidth - row.clientWidth
        }
        requestAnimationFrame(seek)
      }
      // (After the push that brought it here has run out.)
      window.setTimeout(() => {
        box.addEventListener("wheel", mine, { passive: true })
        box.addEventListener("touchstart", mine, { passive: true })
        box.addEventListener("pointerdown", mine)
      }, 700)
      requestAnimationFrame(seek)
    }
  })
  // (A sideways scroll on a trackpad went from segment to segment too,
  // for a few hours on 2026-12-11; Leo had it taken out: "you can remove
  // hscrolling to advance to the next last segment for now, it isnt
  // working". A row under the pointer scrolls as any row does, and the
  // segment changes by its bar, the chevrons, the arrow keys, a finger's
  // swipe, or the demo cursor's own press.)
  useEffect(() => {
    if (!box) return
    type Start = {
      x: number
      y: number
      t: number
      page: [number, number]
      boxes: Array<[Element, number, number]>
    }
    let from: Start | null = null
    const down = (e: TouchEvent) => {
      from = null
      if (e.touches.length !== 1 || !(e.target instanceof Element)) return
      if (
        e.target.closest(
          'input, textarea, [role="slider"], .cds-resize-grip, [data-up]'
        )
      )
        return
      const boxes: Start["boxes"] = []
      for (
        let el: Element | null = e.target;
        el && box.contains(el);
        el = el.parentElement
      )
        boxes.push([el, el.scrollLeft, el.scrollTop])
      const touch = e.touches[0]
      from = {
        x: touch.clientX,
        y: touch.clientY,
        t: e.timeStamp,
        page: [window.scrollX, window.scrollY],
        boxes,
      }
    }
    const up = (e: TouchEvent) => {
      const was = from
      from = null
      if (!was) return letGo(box)
      const touch = e.changedTouches[0]
      const dx = touch.clientX - was.x
      const dy = touch.clientY - was.y
      const swiped =
        Math.abs(dx) >= 56 &&
        Math.abs(dx) >= Math.abs(dy) * 1.5 &&
        e.timeStamp - was.t <= 600 &&
        window.scrollX === was.page[0] &&
        window.scrollY === was.page[1] &&
        !was.boxes.some(
          ([el, left, top]) =>
            Math.abs(el.scrollLeft - left) > 1 ||
            Math.abs(el.scrollTop - top) > 1
        )
      if (swiped) swipe.current(dx < 0 ? 1 : -1)
      else letGo(box)
    }
    const drop = () => {
      from = null
      letGo(box)
    }
    // The Stage's contents go with the finger while it is a swipe to
    // another segment: sideways, with nothing scrolling under it.
    const drag = (e: TouchEvent) => {
      const was = from
      if (!was) return
      const touch = e.touches[0]
      const dx = touch.clientX - was.x
      const dy = touch.clientY - was.y
      const scrolled =
        window.scrollY !== was.page[1] ||
        was.boxes.some(
          ([el, left, top]) =>
            Math.abs(el.scrollLeft - left) > 1 ||
            Math.abs(el.scrollTop - top) > 1
        )
      if (scrolled || Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5)
        return letGo(box)
      pull(box, -dx / 140)
    }
    box.addEventListener("touchmove", drag, { passive: true })
    box.addEventListener("touchstart", down, { passive: true })
    box.addEventListener("touchend", up, { passive: true })
    box.addEventListener("touchcancel", drop, { passive: true })
    return () => {
      box.removeEventListener("touchmove", drag)
      box.removeEventListener("touchstart", down)
      box.removeEventListener("touchend", up)
      box.removeEventListener("touchcancel", drop)
    }
  }, [box])
  useEffect(() => {
    if (!box) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    // The loop only runs while the Stage is on screen and there is
    // something left to play: it asked for a frame, every frame, for as
    // long as the page was open.
    let frame = 0
    let running = false
    let ended = false
    const run = () => {
      if (running || ended) return
      running = true
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const halt = () => {
      running = false
      cancelAnimationFrame(frame)
    }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) run()
      else halt()
    })
    // How far through its part the Stage shows, 0 to 1.
    let through = 0
    const paint = () => {
      const seg = segments[at]
      const total = seg.parts.reduce((sum, p) => sum + timeOf(p), 0)
      const before = seg.parts
        .slice(0, pick)
        .reduce((sum, p) => sum + timeOf(p), 0)
      const bar = line.current?.children[at] as HTMLElement | undefined
      // The overview, a project's first segment, has no playhead (Leo,
      // 2026-12-11: "except overview, make that just flat and filled when
      // on it"): its bar is full for as long as it is the one showing.
      bar?.style.setProperty(
        "--fill",
        at === 0
          ? "1"
          : String(
              Math.min(1, (before + through * timeOf(seg.parts[pick])) / total)
            )
      )
    }
    cursor.current = null
    paint()
    let last = performance.now()
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const by = Math.min(100, now - last)
      last = now
      if (calm.matches || document.hidden || held.current) return
      // (Nor while a picture from the Stage is open large: a lightbox.)
      if (document.querySelector(".stka-veil")) return
      // A part its demo cursor is playing keeps its playhead while the
      // visitor's pointer is in the Stage (Leo, 2026-12-11: "the playheads
      // should still work for these, moving along with the democursor"):
      // the cursor stops itself when the pointer comes into its figure, and
      // the bar follows the cursor, so it stood still only where the
      // pointer was in the Stage but the cursor was still going. A part
      // that goes by its time still waits for the pointer to leave.
      const mine = over.current || focused.current
      if (mine && !cursor.current) return
      if (!mine) spent.current += by
      const time = timeOf(segments[at].parts[pick])
      // A part with a demo cursor goes by the cursor (Leo, 2026-12-09:
      // "this should fill/progress as the demo cursor advances"): the bar
      // fills a step at a time, gliding to each, and the part is over when
      // the cursor's round is, or after a minute and a half whatever the
      // cursor is doing. A part without one goes by its time.
      const told = cursor.current
      let done: boolean
      if (told) {
        const to = told.at / told.of
        through += (to - through) * Math.min(1, by / 260)
        done = (told.end && to - through < 0.01) || spent.current > LONGEST
      } else {
        through = spent.current / time
        done = spent.current >= time
      }
      if (!done) return paint()
      spent.current = 0
      cursor.current = null
      if (pick + 1 < segments[at].parts.length)
        mover.current({ at, pick: pick + 1 })
      else if (at + 1 < segments.length) mover.current({ at: at + 1, pick: 0 })
      else {
        // The end: it rests on the last part, its bar full.
        spent.current = time
        through = 1
        paint()
        ended = true
        halt()
      }
    }
    watch.observe(box)
    return () => {
      halt()
      watch.disconnect()
    }
  }, [box, segments, at, pick])

  // ← and → step through the timeline, outside fields.
  const step = useRef(go)
  useEffect(() => {
    step.current = go
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      // Not from something that uses the arrows itself: a field, a
      // slider, a row of tabs, a menu, a figure's grip, a player, a
      // picture brought up, or anything that has already taken the key.
      if (e.defaultPrevented) return
      const el = e.target as HTMLElement | null
      if (
        el?.closest(
          'input, textarea, select, [contenteditable], video, audio, [role="slider"], [role="tablist"], [role="radiogroup"], [role="menu"], [role="listbox"], [role="dialog"], [role="separator"], .cds-resize-grip, [data-raise]'
        )
      )
        return
      if (e.key === "ArrowRight") step.current(at + 1)
      if (e.key === "ArrowLeft") step.current(at - 1)
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [at])

  // Nothing is said beside a figure here; its cursor only says how far
  // through its steps it is, for the timeline.
  // One demo cursor to a segment (Leo, 2026-12-09: "should be 1 demo
  // cursor per segment, if a segment has tabs the demo cursor should
  // itself go click them to go to the next example", and "it would be
  // neat if the demo cursor also switched subthemes on occasion"): a
  // part's cursor ends its round by going up to the next part's name and
  // pressing it, and in some parts it goes to a theme dot half way
  // through. The figure's own cursor cannot leave its figure, so the
  // Stage has one of its own for the trip (`.stg-hand`): the figure's
  // hands over where it is, and comes back in when the trip is done.
  // A part that is one figure of several things names them at the top
  // left as its stops (Leo, 2026-12-09: "i really mean for these to be in
  // 1 figure with a mock skeleton post, except for the components", then
  // "and should be the pattern everywhere"): the one the demo cursor is
  // on is marked, and a press on another sends the cursor there.
  // (Kept with the part it was said of, so a new part starts with none.)
  const [stopOf, setStop] = useState<{ part: string; name: string } | null>(
    null
  )
  const stop = stopOf?.part === part.slug ? stopOf.name : null
  const showing = useRef(part.slug)
  useEffect(() => {
    showing.current = part.slug
  }, [part.slug])
  const jumper = useRef<((name: string) => void) | null>(null)
  const hand = useRef<HTMLImageElement>(null)
  const where = useRef({
    at,
    pick,
    parts: segment.parts.length,
    of: segments.length,
  })
  useEffect(() => {
    where.current = {
      at,
      pick,
      parts: segment.parts.length,
      of: segments.length,
    }
  })
  const sink = useMemo(
    () => ({
      tell: () => {},
      // Every demo cursor plays quiet: a part's notes are all there, still,
      // in the Stage's gutters (`Annotated`), not told as the cursor goes.
      quiet: true,
      // (No trips of the cursor's own to a theme dot any more: Leo,
      // 2026-12-09, "remove demo cursor randomly changing subthemes, its
      // too unexpected". `reach` is still here for an `out` step a figure
      // may ask for itself.)
      reach: async (what: string, start: { x: number; y: number }) => {
        const tip = hand.current
        const top = tip?.closest(".stg-box")
        if (!tip || !top) return
        const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
        let to: HTMLElement | null | undefined
        if (what === "next")
          // The next segment's bar in the timeline.
          to = top.querySelector<HTMLElement>(
            `.stg-line li:nth-child(${where.current.at + 2}) button`
          )
        if (!to) return
        const ground = top.getBoundingClientRect()
        const goal = to.getBoundingClientRect()
        const place = (x: number, y: number) =>
          `${Math.round(x - ground.left)}px ${Math.round(y - ground.top)}px`
        tip.src = "/cursors/arrow.svg"
        tip.style.transition = "none"
        tip.style.translate = place(start.x, start.y)
        tip.style.opacity = "1"
        // (Drawn there before it sets off.)
        void tip.offsetWidth
        tip.style.transition = ""
        tip.style.translate = place(
          goal.left + goal.width / 2,
          goal.top + goal.height / 2
        )
        await wait(620)
        tip.src = "/cursors/pointer.svg"
        to.dataset.state = "hover"
        await wait(260)
        delete to.dataset.state
        to.click()
        await wait(700)
        tip.style.opacity = "0"
      },
      // A segment's last part ends its round by going down to the next
      // segment's bar and pressing it (Leo, 2026-12-11: "when a demo
      // cursor is at it's end have it actually go and click the next
      // segment to advance"): one more step for the cursor, out of its
      // figure, which `reach` above does with the Stage's own hand. The
      // press is the bar's own, so the segment changes on the wave from
      // it, as when a visitor presses it.
      weave: (steps: Array<DemoStep>) => {
        const now = where.current
        return steps.length > 1 &&
          now.pick === now.parts - 1 &&
          now.at + 1 < now.of
          ? [...steps, { on: "", out: "next" }]
          : steps
      },
      stop: (name: string) => setStop({ part: showing.current, name }),
      jumps: (to: (name: string) => void) => {
        jumper.current = to
        return () => {
          if (jumper.current === to) jumper.current = null
        }
      },
      step: (now: number, of: number) => {
        if (of < 2) return
        // (A round once over stays over: the cursor starts its next a
        // moment later, and the Stage is on its way by then.)
        const end = cursor.current?.end || now >= of
        cursor.current = { at: end ? of : now, of, end }
      },
    }),
    []
  )

  // Paused, the part's demo cursor is told to stay away (`still`).
  const told = useMemo(
    () => (paused ? { ...sink, still: true } : sink),
    [sink, paused]
  )

  // Whether this part took another's place in the same segment (it fades
  // in) or came with a new segment (the wave carries it).
  const segmentSeen = useRef<number | null>(null)
  // (The ref is the last commit's segment, read on purpose.)
  // eslint-disable-next-line react-hooks/refs
  const swapped = segmentSeen.current === at
  useEffect(() => {
    segmentSeen.current = at
  }, [at])

  // A new segment starts from its top; another part of the same one is
  // scrolled to, where it sits as it would alone in the Stage.
  const view = useRef<HTMLDivElement>(null)
  const was = useRef(at)
  // (The visitor scrolled to this part themself: nothing to scroll to.)
  const theirs = useRef(false)
  useEffect(() => {
    const port = view.current
    if (!port) return
    const fresh = was.current !== at
    was.current = at
    if (theirs.current) {
      theirs.current = false
      return
    }
    // (No `return port.scrollTo()`: in newer browsers it returns a
    // promise, which an effect must not.)
    if (fresh) {
      port.scrollTo({ top: 0 })
      return
    }
    const to = port.querySelector<HTMLElement>(`[data-part="${pick}"]`)
    if (!to) return
    const top =
      to.getBoundingClientRect().top -
      port.getBoundingClientRect().top +
      port.scrollTop -
      parseFloat(getComputedStyle(port).paddingTop)
    port.scrollTo({
      top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    })
  }, [at, pick])
  // A wheel turned up or down over the Stage moves whatever there scrolls
  // sideways (Leo, 2026-12-14: "v scrolling any stage that can h scroll,
  // should h scroll"; the overview's row already did, by `wheelIn` on its
  // drift, which runs first and is left alone here). Something under the
  // pointer that can still scroll that way up or down keeps the wheel, and
  // at the row's two ends the wheel is the page's again.
  useEffect(() => {
    const port = view.current
    if (!port) return
    const turn = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey) return
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const by = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      const chain: Array<HTMLElement> = []
      let el = e.target instanceof HTMLElement ? e.target : null
      while (el && el !== port) {
        chain.push(el)
        el = el.parentElement
      }
      const part = port.querySelector<HTMLElement>(".stg-part")
      if (part && !chain.includes(part)) chain.push(part)
      let row: HTMLElement | null = null
      for (const box of chain) {
        const style = getComputedStyle(box)
        const high = box.scrollHeight - box.clientHeight
        if (
          high > 1 &&
          /auto|scroll/.test(style.overflowY) &&
          (by > 0 ? box.scrollTop < high - 1 : box.scrollTop > 1)
        )
          return
        if (
          !row &&
          box.scrollWidth - box.clientWidth > 1 &&
          /auto|scroll/.test(style.overflowX)
        )
          row = box
      }
      if (!row || "wheelRow" in row.dataset) return
      const max = row.scrollWidth - row.clientWidth
      const to = Math.max(0, Math.min(max, row.scrollLeft + by))
      if (Math.abs(to - row.scrollLeft) < 1) return
      e.preventDefault()
      row.scrollLeft = to
    }
    port.addEventListener("wheel", turn, { passive: false })
    return () => port.removeEventListener("wheel", turn)
  }, [])
  // A visitor who scrolls the preview to another part is at that part:
  // its name is the one marked, and its demo cursor the one that plays.
  useEffect(() => {
    const port = view.current
    if (!port) return
    let own = false
    let timer = 0
    const took = () => {
      own = true
    }
    const settle = () => {
      window.clearTimeout(timer)
      if (!own) return
      timer = window.setTimeout(() => {
        own = false
        const middle = port.getBoundingClientRect().top + port.clientHeight / 2
        const parts = [...port.querySelectorAll<HTMLElement>("[data-part]")]
        const found = parts.findIndex((el) => {
          const r = el.getBoundingClientRect()
          return r.top <= middle && r.bottom > middle
        })
        if (found < 0 || found === where.current.pick) return
        theirs.current = true
        spent.current = 0
        setPos({ at: where.current.at, pick: found })
      }, 180)
    }
    port.addEventListener("wheel", took, { passive: true })
    port.addEventListener("touchmove", took, { passive: true })
    port.addEventListener("scroll", settle, { passive: true })
    return () => {
      window.clearTimeout(timer)
      port.removeEventListener("wheel", took)
      port.removeEventListener("touchmove", took)
      port.removeEventListener("scroll", settle)
    }
  }, [])

  // A part taller than the Stage scrolls inside it, straight away, and so
  // does anything that scrolls inside a figure here: no click to scroll
  // (Leo, 2026-12-09: "remove click to scroll juast have nested scrolling
  // in the stage").

  return (
    <ThemeProvider
      accent={project.accent}
      scope={project.scope}
      themes={project.themes}
      whole=".stg-box"
      night={project.night}
    >
      <Box set={setBox}>
        <div className="stg-top">
          {part.stops ? (
            <div
              className="stg-parts"
              role="group"
              aria-label={`${segment.title}, its parts`}
            >
              {part.stops.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={stop ? name === stop : i === 0}
                  onClick={() => {
                    spent.current = 0
                    jumper.current?.(name)
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : segment.parts.length > 1 ? (
            <div
              className="stg-parts"
              role="group"
              aria-label={`${segment.title}, its parts`}
            >
              {segment.parts.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={i === pick}
                  onClick={() => go(at, i)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {/* (On the overview's row too, so the site's dark mode shows
              there as a pick: Leo, 2026-12-10, "overviews i thinkg should
              show sub themes again like awhile ago". A project with no
              themes has no dots.) */}
          <Themes />
        </div>

        <div
          ref={view}
          className="stg-view"
          data-scaled
          // The demo cursor scrolls this box to what it is going to: a
          // bento's tile stacked on a phone, or something further down a
          // part taller than the Stage.
          data-demo-scroll=""
          // (The visitor's own pointer only: a demo cursor tells what it
          // rests on with pointer events of its own, which arrive here as
          // an enter with no leave until its round ends, and the timeline
          // stood still under them.)
          onPointerEnter={(e) => {
            if (e.nativeEvent.isTrusted) over.current = true
          }}
          onPointerLeave={(e) => {
            if (e.nativeEvent.isTrusted) over.current = false
          }}
          onFocus={(e) => {
            if (e.target.matches(":focus-visible")) focused.current = true
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              focused.current = false
          }}
        >
          <FreeScroll value>
            <FlatProvider value>
              {/* One part at a time (Leo, 2026-12-10: "every stage segment
                  (except overview) should be a bento group or a single
                  preview"; a segment's parts were stacked one under
                  another, a window to each, and the view scrolled from
                  one to the next). Another part of the same segment takes
                  this one's place with a quick fade; a new segment comes
                  in on the wave, with no fade under it. */}
              <div
                key={part.slug}
                className="stg-part"
                // (Where a part scrolls sideways, a bento's row, the demo
                // cursor scrolls it to the tile it is going to.)
                data-demo-side=""
                data-part={pick}
                data-swap={swapped ? "" : undefined}
              >
                <NoteSinkProvider value={told}>
                  <Suspense fallback={null}>
                    <Annotated on={Boolean(part.noted)}>
                      <Shown part={part} />
                    </Annotated>
                  </Suspense>
                </NoteSinkProvider>
              </div>
            </FlatProvider>
          </FreeScroll>
        </div>

        <img
          ref={hand}
          className="stg-hand"
          src="/cursors/arrow.svg"
          alt=""
          aria-hidden
        />

        <div className="stg-foot">
          <ol ref={line} className="stg-line" aria-label="Timeline">
            {segments.map((s, i) => (
              // (The bars are all one length, as a story's are: Leo,
              // 2026-12-11, "all equal length". Each was as long as its
              // segment plays for until then.)
              <li key={s.slug}>
                <button
                  type="button"
                  aria-label={s.title}
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at ? "" : undefined}
                  data-name={s.title}
                  onPointerEnter={keepTip}
                  onFocus={keepTip}
                  onClick={() => go(i)}
                >
                  <i />
                </button>
              </li>
            ))}
          </ol>
          {/* Back and next are the site's own pill buttons, with its hover
              wave, on a press too (Leo,
              2026-12-09: "left right chevron should be our regular button
              components, with wave effect hover and click"). */}
          <div className="stg-steps">
            <Button
              variant="pill"
              className="w-9 px-0"
              aria-label={paused ? "Play" : "Pause"}
              aria-pressed={paused}
              data-wave
              data-wave-click
              onClick={() => {
                setPaused(!paused)
                notify(paused ? "Stage playing" : "Stage paused")
              }}
            >
              {paused ? (
                <TbPlayerPlayFilled aria-hidden />
              ) : (
                <TbPlayerPauseFilled aria-hidden />
              )}
            </Button>
            <Button
              variant="pill"
              className="w-9 px-0"
              aria-label="Previous"
              disabled={at === 0}
              data-wave
              data-wave-click
              onClick={() => go(at - 1)}
            >
              <TbChevronLeft aria-hidden />
            </Button>
            <Button
              variant="pill"
              className="w-9 px-0"
              aria-label="Next"
              disabled={at === segments.length - 1}
              data-wave
              data-wave-click
              onClick={() => go(at + 1)}
            >
              <TbChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      </Box>

      <p className="stg-cap" data-no-wave="">
        {/* A bento's tiles are named in the tiles; the Stage's own caption
            is short: what is showing where that needs saying, and the
            segment's number. */}
        {(segment.caption ?? (part.view ? null : part.name)) && (
          <>
            {segment.caption ?? part.name}
            <span aria-hidden> · </span>
          </>
        )}
        {String(at + 1).padStart(2, "0")} /{" "}
        {String(segments.length).padStart(2, "0")}
      </p>

      <div className="stg-text" data-no-wave="">
        <h2 className="font-semibold">{segment.title}</h2>
        {/* The project's facts, with its overview (Leo, 2026-12-11: "the
            overviews, maybe before 1st P block, should have the metadata we
            had before, but make it label on the left, value on the
            right"). */}
        {pos.at === 0 && project.facts && (
          <dl className="stg-facts">
            {project.facts.map(([label, values]) => (
              <div key={label}>
                <dt>{label}</dt>
                {values.map((value, i) => (
                  <dd key={i}>{value}</dd>
                ))}
              </div>
            ))}
          </dl>
        )}
        {segment.text.map((text) => (
          <p key={text} className="text-pretty">
            {text}
          </p>
        ))}
      </div>
    </ThemeProvider>
  )
}

/** How long a part shows before the presentation moves on, in ms. */
const timeOf = (part: StagePart) => part.time ?? 16000
/** The longest a part waits on its demo cursor. */
const LONGEST = 240000

function Shown({ part }: { part: StagePart }) {
  if (part.view) return <part.view />
  const Live = LIVE[part.slug] as (typeof LIVE)[string] | undefined
  return Live ? <Live /> : null
}

/** The figures' theme dots, at the Stage's top right. */
/** The Stage's box, in the theme its figures wear. */
function Box({
  set,
  children,
}: {
  set: (el: HTMLDivElement | null) => void
  children: React.ReactNode
}) {
  const { theme, scope } = usePreviewTheme()
  return (
    <div
      ref={set}
      className="stg-box"
      data-system={scope}
      data-theme={theme}
      data-no-wave
    >
      {children}
    </div>
  )
}

function Themes() {
  const { theme, setTheme, themes, scope } = usePreviewTheme()
  // (A project with no themes of its own has no dots.)
  if (!themes.length) return null
  return (
    <div className="stg-themes" role="group" aria-label="Theme">
      {themes.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          data-theme={id}
          aria-label={`${name} theme`}
          aria-pressed={theme === id}
          title={name}
          onClick={(e) => {
            if (theme !== id && e.isTrusted) notify(`Stage switched to ${name}`)
            setTheme(id, e)
          }}
          className={cn(
            scope,
            "h-5 w-5 rounded-full outline outline-1 -outline-offset-1 outline-[color:var(--cds-border-2)] [corner-shape:round]",
            theme === id && "outline-2 outline-offset-1 outline-tint"
          )}
        />
      ))}
    </div>
  )
}
