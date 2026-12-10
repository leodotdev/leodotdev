import { useLocation } from "@tanstack/react-router"
import { createContext, useContext, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ui/button"
import { stopWaves, wave, wavesOn } from "@/lib/wave"

/**
 * Where a list opens and closes on a spring, with no wave (the Stage
 * layout; Leo, 2026-12-09: "show more show less doesnt need the wave
 * effect, but i do like the skeleton, maybe some smooth liquidy bouncy
 * slick reveal down and up"). See `spring` in `useShowMore`.
 */
export const SpringLists = createContext(false)

/**
 * A soft spring from 0 to 1, about 8% past and back, settled by `SPRING`
 * (0.7s until Leo asked for it snappier, 2026-12-09).
 */
const SPRING = 460
const sprung = (t: number) => {
  const z = 0.62
  const w = 21
  const d = w * Math.sqrt(1 - z * z)
  const s = (t * SPRING) / 1000
  return t >= 1
    ? 1
    : 1 -
        Math.exp(-z * w * s) *
          (Math.cos(d * s) + ((z * w) / d) * Math.sin(d * s))
}
/** Keyframes along that spring, from one value to another. */
const springFrames = <T,>(at: (p: number) => T) =>
  Array.from({ length: 41 }, (_, i) => at(sprung(i / 40)))

/** Everything in `root` laid out after `el`, outermost last. */
const following = (el: Element, root: Element) => {
  const out: Array<HTMLElement> = []
  for (let at: Element | null = el; at && at !== root; at = at.parentElement)
    for (let n = at.nextElementSibling; n; n = n.nextElementSibling)
      out.push(n as HTMLElement)
  return out
}

type Toggle = {
  label: string
  onClick: (e: React.MouseEvent<HTMLElement>) => void
}

/**
 * How many rows each of the home page's sections starts with (Leo,
 * 2026-11-23: "for each section, show 3 listitems then show more").
 */
export const PAGE_SIZE = 3

/** How far past the window the wave's picture of a section may go, in px. */
const REACH = 2400
/** How long the sections round a list take to make room or close up, in milliseconds. */
const GLIDE = 520
/** Quick away, long to settle: near `cubic-bezier(0.23, 1, 0.32, 1)`. */
const ease = (t: number) => 1 - Math.pow(1 - t, 5)

const put = (els: Array<HTMLElement>, y: number) => {
  for (const el of els) el.style.translate = y ? `0 ${y}px` : ""
}

/**
 * A home section as one sheet for the Show more wave: the page's
 * background, as wide as the window (`bleed`), and from the line above the
 * section to the line below (`-my-12 py-12` takes in the 48px either side).
 * A box with no background of its own is loose content to the wave, which
 * then plays on each thing inside it (Leo, 2026-12-01: "should be on the
 * section, like tabs, not on each element in the section").
 */
/** How far each list was opened, by history entry and list (`useShowMore`). */
const kept = new Map<string, number>()

export const SHEET = "bleed -my-12 bg-background py-12"

/**
 * A list that starts with its first `pageSize` items and can be expanded to
 * all of them, then collapsed again. Put `sectionRef` and `SHEET` on the
 * section the list sits in and render `<ShowMoreButton toggle={toggle} />`
 * under the list.
 *
 * The list is swapped by the site's wave, in that section and nothing else,
 * from the button (Leo, 2026-12-01: "maybe just our effect on that section,
 * the other side having the whole list"; 2026-12-02: "should only be in
 * that section, like tabs wave effect"), while the sections round it glide
 * out of its way or back.
 *
 * The wave swaps two pictures of one box, so it cannot carry a change of
 * the box's size: a wave whose own change resized its box was cut off at
 * the size the box had ("almost there, the effect gets clipped"). Two ways
 * round that were tried and dropped. The wave took in everything that
 * moved (the section with all after it for Show more, the whole page for
 * Show less), which was more than the section. Then the section was
 * resized at the press and the wave played after (his idea, 2026-12-02),
 * which made the resize a hard cut before the wave: "it works a little on
 * expand, but not at all the other way, either way, it's janky".
 *
 * So the box the wave plays in is the section at its taller height, both
 * ways, and what the neighbors do is a glide:
 *
 * - Show more. At the press the list is drawn at its new length, the rows
 *   it gains as skeletons, and the sections after it are held where they
 *   were (a `translate`), over the room that has opened. They glide down
 *   to their new place as the wave, under them, turns the skeletons into
 *   the rows.
 * - Show less. Nothing moves at the press. The wave swaps the long list for
 *   the short one, set at the foot of the box so the button stays where it
 *   was pressed, and the sections before it glide down over the room the
 *   rows leave. When the wave is over, the section takes its short height
 *   and the page is scrolled back by as much, at once, which shows nothing:
 *   everything is already where that puts it. (Near the top of the page,
 *   where the window cannot be scrolled back that far, the sections after
 *   glide up by the rest.)
 *
 * The wave's canvas lies over the whole box and over everything else on
 * the page, so it is clipped, frame by frame, to what the gliding sections
 * have left uncovered (`canvas` in `wave`'s options).
 *
 * A press while all this is under way finishes it at once. With waves off
 * the list simply changes. With a mouse the rows used to come and go
 * themselves, first springing down one by one (2026-11-23), then coming
 * into focus as the list's edge passed them (an hour on 2026-12-01; he did
 * not like the fade and blur).
 */
export function useShowMore<T>(
  items: Array<T>,
  id: string,
  pageSize = PAGE_SIZE
) {
  // A list left open stays open on the way back to it (Leo, 2026-12-04:
  // "if i click show more on work home, click on a project, then go back,
  // the section is closed, it should stay open"). How far each list was
  // opened is kept for the entry in the tab's history it was opened on, so
  // Back finds it as it was, and the page is laid out at its full length
  // from its first render, where the router puts the scroll back; a new
  // visit to the page, by a link, starts it closed. Kept for the life of
  // the page only: a page loaded afresh is the server's, closed.
  const entry = useLocation({
    select: (l) => l.state.__TSR_key ?? l.state.key ?? l.href,
  })
  const [key] = useState(() => `${entry} ${id}`)
  const [count, setShown] = useState(() => kept.get(key) ?? pageSize)
  const setCount = (next: number) => {
    kept.set(key, next)
    setShown(next)
  }
  const springy = useContext(SpringLists)
  const sectionRef = useRef<HTMLDivElement>(null)
  /** Finishes the change under way, if there is one (see `end`). */
  const flight = useRef<(() => boolean) | null>(null)

  /** The change with no wave: Show less keeps the button where it was pressed. */
  const plain = (next: number, button: HTMLElement) => {
    // Read before anything changes: WebKit pulls the window back the
    // moment a page loses height under it.
    const top = button.getBoundingClientRect().top
    flushSync(() => setCount(next))
    const at = button.getBoundingClientRect().top + window.scrollY
    if (next < count && Math.abs(at - top - window.scrollY) >= 1)
      window.scrollTo({ top: at - top, behavior: "instant" })
  }

  /**
   * The change on a spring, with no wave (`SpringLists`). Show more: the
   * list is drawn at its new length at once, the rows it gains as
   * skeletons; the section is clipped back to where it ended, and that
   * edge, with everything under it, springs down to its new place, a touch
   * past and back; then the skeletons become their rows, one after
   * another. Show less: the edge and everything under it rise over the
   * rows that go, quickly and with no bounce, as those rows fade, and then
   * the list is cut. Only `translate`, `clip-path`, and `opacity` move.
   */
  const spring = (
    next: number,
    section: HTMLElement,
    after: Array<HTMLElement>
  ) => {
    const anims: Array<Animation> = []
    const timers: Array<number> = []
    const fresh: Array<Element> = []
    const more = next > count
    let cut = more
    const end = () => {
      if (flight.current !== end) return true
      flight.current = null
      for (const a of anims) a.cancel()
      for (const t of timers) window.clearTimeout(t)
      for (const el of fresh) el.removeAttribute("data-skel")
      if (!cut) flushSync(() => setCount(next))
      cut = true
      return true
    }
    flight.current = end
    const clip = (y: number) => `inset(-64px -64px ${y}px -64px)`

    if (more) {
      const short = section.offsetHeight
      const had = new Set(section.querySelectorAll("*"))
      flushSync(() => setCount(next))
      for (const el of section.querySelectorAll("*"))
        if (!had.has(el) && el.parentElement && had.has(el.parentElement)) {
          el.setAttribute("data-skel", "")
          fresh.push(el)
        }
      const room = section.offsetHeight - short
      const last = fresh.at(-1)
      if (room <= 0 || !last) return void end()
      const timing = { duration: SPRING, fill: "backwards" as const }
      for (const el of [...following(last, section), ...after])
        anims.push(
          el.animate(
            springFrames((p) => ({ translate: `0 ${room * (p - 1)}px` })),
            timing
          )
        )
      anims.push(
        section.animate(
          springFrames((p) => ({ clipPath: clip(room * (1 - p)) })),
          timing
        )
      )
      // The skeletons come in one after another, each up a few pixels as
      // it fades in, and become their rows in the same order (Leo,
      // 2026-12-09: "have show more less items stagger skeleton load in,
      // snappier").
      const top = (fresh[0] as HTMLElement).offsetTop
      fresh.forEach((el, n) => {
        anims.push(
          el.animate(
            [
              { opacity: 0, translate: "0 10px" },
              { opacity: 1, translate: "0 0" },
            ],
            {
              duration: 220,
              delay: n * 45,
              easing: "cubic-bezier(0.23, 1, 0.32, 1)",
              fill: "backwards",
            }
          )
        )
        // A row stays a skeleton until the list's edge has opened past
        // its top, so a tall row far down the new room (a reference's
        // quote) is still a skeleton when it comes into sight, as a short
        // row is (Leo, 2026-12-10: "show more show less for references
        // should be same as others with skeletons load"; by the count
        // alone, every reference was already its words before the edge
        // reached it).
        const down = Math.max(
          0,
          Math.min(1, ((el as HTMLElement).offsetTop - top) / room)
        )
        timers.push(
          window.setTimeout(
            () => el.removeAttribute("data-skel"),
            200 + Math.max(n * 45, down * SPRING * 0.7)
          )
        )
      })
      timers.push(window.setTimeout(end, SPRING + fresh.length * 45))
      return
    }

    // Show less. The rows are the children of the one box in the section
    // that holds as many as are showing.
    const list = [...section.querySelectorAll("*")].find(
      (el) => el.children.length === count
    )
    const keep = list?.children[next - 1]
    const lastRow = list?.lastElementChild
    if (!keep || !lastRow) return void end()
    const lost = Math.round(
      lastRow.getBoundingClientRect().bottom -
        keep.getBoundingClientRect().bottom
    )
    if (lost <= 0) return void end()
    // Quicker than opening, but still a glide (Leo, 2026-12-10: "closing
    // feels jerky. i like closing being faster, but it should still feel
    // smooth"): the edge rises on a curve that sets off gently and settles
    // long, for a time that grows with how far it has to go, 260ms for a
    // few rows to 420ms for a long list. It was 240ms whatever the
    // distance on a curve that covered most of it in its first frames,
    // which over the references' several hundred pixels was a snap. The
    // rows that go fade as the edge comes up over them, the last first.
    const time = Math.round(Math.max(260, Math.min(420, 200 + lost * 0.3)))
    const glide = "cubic-bezier(0.32, 0.72, 0, 1)"
    const going = [...keep.parentElement!.children].slice(next).reverse()
    going.forEach((el, n) =>
      anims.push(
        el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: time * 0.6,
          delay: Math.min((n * time * 0.3) / going.length, time * 0.3),
          easing: "ease-out",
          fill: "forwards",
        })
      )
    )
    const timing = {
      duration: time,
      easing: glide,
      fill: "forwards" as const,
    }
    for (const el of [...following(lastRow, section), ...after])
      anims.push(
        el.animate(
          [{ translate: "0 0" }, { translate: `0 ${-lost}px` }],
          timing
        )
      )
    anims.push(
      section.animate([{ clipPath: clip(0) }, { clipPath: clip(lost) }], timing)
    )
    timers.push(window.setTimeout(end, time))
  }

  const show = (next: number, e: React.MouseEvent<HTMLElement>) => {
    const button = e.currentTarget
    const section = sectionRef.current
    // A press while a change is under way finishes it, and its wave. If
    // that change had not yet swapped the list, the button still read as
    // it did, and this press asks for the same thing: nothing more to do.
    if (flight.current && !flight.current()) return stopWaves(button)
    // The button's own hover wave is ended first: its picture would
    // otherwise sit where the button used to be.
    stopWaves(button)
    const all = section?.parentElement
      ? ([...section.parentElement.children] as Array<HTMLElement>)
      : []
    const i = section ? all.indexOf(section) : -1
    if (springy && section && i >= 0) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return flushSync(() => setCount(next))
      return spring(next, section, all.slice(i + 1))
    }
    if (!section || i < 0 || !wavesOn()) return plain(next, button)
    const before = all.slice(0, i)
    const after = all.slice(i + 1)
    const more = next > count
    const style = section.style

    // The glides: each set of sections from one offset to another.
    let glides: Array<{ els: Array<HTMLElement>; from: number; to: number }> =
      []
    let started = 0
    let frame = 0
    let canvas: HTMLCanvasElement | null = null
    // Shows the wave's canvas only between the sections above and below,
    // wherever their glide has them.
    const clip = () => {
      if (!canvas?.isConnected) return
      const box = canvas.getBoundingClientRect()
      const above = before.at(-1)?.getBoundingClientRect().bottom ?? box.top
      const below = after.at(0)?.getBoundingClientRect().top ?? box.bottom
      const top = Math.max(0, Math.ceil(above - box.top))
      const bottom = Math.max(0, Math.ceil(box.bottom - below))
      canvas.style.clipPath =
        top || bottom ? `inset(${top}px 0 ${bottom}px 0)` : ""
    }
    const tick = (now: number) => {
      const p = ease(Math.min(1, (now - started) / GLIDE))
      for (const g of glides) put(g.els, g.from + (g.to - g.from) * p)
      clip()
      frame = requestAnimationFrame(tick)
    }
    const glide = (set: typeof glides) => {
      glides = set
      started = performance.now()
      for (const g of glides) put(g.els, g.from)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(tick)
    }

    let swapped = false
    // Show more: the rows the list gained, skeletons until the wave.
    const fresh: Array<Element> = []
    // Show less: how far the page is scrolled back, and how much the list
    // lost (more than that only near the top of the page, where the window
    // cannot be scrolled back so far).
    let back = 0
    let gone = 0
    // Show less: the page has been put as it will be left (`settle`).
    let settled = false
    const swap = () => {
      // (Already done, by a press that finished the change early.)
      if (swapped) return
      swapped = true
      if (more) {
        // The rows are already there, as skeletons: the wave turns them
        // into themselves.
        for (const el of fresh) el.removeAttribute("data-skel")
        return
      }
      // The box keeps its height through the swap: a page that is
      // shorter even for a moment has its window pulled back by the
      // browser. What the list lost is read off the button, which rises
      // by as much inside the held box.
      const tall = section.offsetHeight
      const pad = parseFloat(getComputedStyle(section).paddingTop) || 0
      const top = button.getBoundingClientRect().top
      style.setProperty("min-height", `${tall}px`)
      flushSync(() => setCount(next))
      const lost = Math.round(top - button.getBoundingClientRect().top)
      if (lost <= 0) return
      gone = lost
      back = Math.max(0, Math.min(lost, window.scrollY))
      style.setProperty("padding-top", `${pad + back}px`)
      glide([
        { els: before, from: 0, to: back },
        { els: after, from: 0, to: back - lost },
      ])
    }
    /**
     * Show less: puts the page as it will be left, the moment the wave has
     * its second picture and no longer needs the section held tall: the
     * section takes its short height and the page is scrolled back by as
     * much. Nothing moves on screen for it: the glides carry on from where
     * they are, measured from the sections' new places, and the wave's
     * canvas is moved up the page by as much as the page was scrolled.
     * Until this, the sections above are held down the page by a
     * `translate`, and a visitor who scrolled to the top found the room
     * they had left, an empty band over the header as tall as the rows that
     * went, until the wave ended (Leo, 2026-12-03: "if i click show less
     * and scroll up really quick, i see this giant gap, but then it snaps
     * into place"). That is now a few frames, not the length of the wave.
     */
    const settle = () => {
      if (settled || more || !swapped || !gone || flight.current !== end) return
      settled = true
      const y = window.scrollY - back
      for (const g of glides) {
        const shift = g.els === before ? back : back - gone
        g.from -= shift
        g.to -= shift
      }
      const p = ease(Math.min(1, (performance.now() - started) / GLIDE))
      for (const g of glides) put(g.els, g.from + (g.to - g.from) * p)
      style.removeProperty("min-height")
      style.removeProperty("padding-top")
      if (back) {
        window.scrollTo({ top: y, behavior: "instant" })
        canvas?.style.setProperty("translate", `0 ${-back}px`)
      }
      clip()
    }
    /** Finishes the change at once; says whether the list had been swapped. */
    const end = () => {
      if (flight.current !== end) return true
      flight.current = null
      cancelAnimationFrame(frame)
      const had = swapped
      if (!swapped) {
        if (more) for (const el of fresh) el.removeAttribute("data-skel")
        else plain(next, button)
      }
      swapped = true
      const y = window.scrollY - back
      put(before, 0)
      put(after, 0)
      style.removeProperty("min-height")
      style.removeProperty("padding-top")
      // (Unless the page was already put as it is left: `settle`.)
      if (back && !settled) window.scrollTo({ top: y, behavior: "instant" })
      // The canvases are reused: the next wave on this one starts unclipped
      // and where the library puts it.
      canvas?.style.removeProperty("clip-path")
      canvas?.style.removeProperty("translate")
      return had
    }
    flight.current = end

    if (more) {
      // The list is drawn at its new length at once, the rows it gains as
      // skeletons of themselves, as a page arriving is (Leo, 2026-12-07:
      // "show more items can have the same skeletons right before wave");
      // the wave's change is taking the skeleton off them. What is new is
      // whatever the section did not hold before.
      const short = section.offsetHeight
      const had = new Set(section.querySelectorAll("*"))
      flushSync(() => setCount(next))
      for (const el of section.querySelectorAll("*"))
        if (!had.has(el) && el.parentElement && had.has(el.parentElement)) {
          el.setAttribute("data-skel", "")
          fresh.push(el)
        }
      const room = section.offsetHeight - short
      if (room > 0) glide([{ els: after, from: -room, to: 0 }])
    }
    void wave(section, swap, {
      // From where the button was pressed: growing, the button itself has
      // gone to the foot of the longer list by the time the wave starts.
      source: button,
      focus: e.nativeEvent,
      // The whole section is pictured, past the window's foot too: with
      // only the part in the window, a visitor who scrolled on down while
      // the wave played came to the picture's edge, a hard line across the
      // section with the page as it is under it (Leo, 2026-12-03: "if i
      // click show more on the references section and i quickly scroll
      // down, i can break the effect and see the clipping").
      reach: REACH,
      canvas: (made) => {
        canvas = made
        clip()
      },
      pictured: settle,
    }).then(end, end)
  }

  const hasMore = count < items.length
  const toggle: Toggle | null = hasMore
    ? { label: "Show more", onClick: (e) => show(items.length, e) }
    : count > pageSize
      ? { label: "Show less", onClick: (e) => show(pageSize, e) }
      : null

  return { sectionRef, visible: items.slice(0, count), toggle }
}

/** The button under an expandable list; nothing when the list fits its page. */
export function ShowMoreButton({ toggle }: { toggle: Toggle | null }) {
  if (!toggle) return null
  return (
    <div className="flex justify-center px-9 pt-8 md:px-12">
      {/* `data-clear-pill`: the back-to-top pill, which sits in the middle
          of the window's bottom as this does of the page, keeps out of its
          way (BackToTop). */}
      <Button
        variant="pill"
        data-wave-manual
        data-clear-pill
        onClick={toggle.onClick}
      >
        {toggle.label}
      </Button>
    </div>
  )
}
