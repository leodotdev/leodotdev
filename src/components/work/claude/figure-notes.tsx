import { useEffect, useState } from "react"
import { NoteLayer } from "@/components/work/plasmic/notes"
import type { NoteNav } from "@/components/work/plasmic/notes"
import type { Note, Rect } from "@/components/work/plasmic/types"

/**
 * A note on a docs figure: what a step of its demo cursor is showing, said
 * beside the figure as the cursor gets there (Leo, 2026-11-23: "bring
 * annotations and story telling to my other work projects… as the figures
 * come into view"). The kinds, the card, the outline round its part, and
 * the arrow are /work/plasmic's (`NoteLayer`): a direction in red, how it
 * works in blue, a discovery in green, and a title that names its part.
 * Like every caption on these pages, it says only what the system's Figma
 * file bears out.
 */
export type FigureNote = {
  kind: Note["kind"]
  title: string
  text: string
  /**
   * What it is of, as a selector in the figure, where that is not the
   * step's own element (something the step's press opened).
   */
  on?: string
}

/** The notes showing on a figure, each with the element it is of. */
export type Noted = {
  /** The `<figure>` they are drawn in. */
  host: HTMLElement
  items: Array<{
    note: FigureNote
    el: Element
    /**
     * What the note points at while its part is out of sight (scrolled out
     * of a box that scrolls in the figure), with the guided tour off, so
     * the note still shows: the figure itself.
     */
    or?: Element
  }>
  /** Fading out, about to be taken away. */
  leaving?: boolean
  /** Shown all at once with the guided tour off: there at once, not typed. */
  still?: boolean
  /** The way to the notes before and after this one (`NoteNav`). */
  nav?: NoteNav
}

/**
 * What cuts a part off inside its figure (a phone's screen, a list that
 * scrolls): its outline is drawn only where the part shows, and a part
 * scrolled out of such a box takes its note with it.
 */
function clipsOf(el: Element, host: HTMLElement) {
  const list: Array<Element> = []
  for (
    let box = el.parentElement;
    box && box !== host && host.contains(box);
    box = box.parentElement
  ) {
    const style = getComputedStyle(box)
    if (style.overflowX !== "visible" || style.overflowY !== "visible")
      list.push(box)
  }
  return list
}

/**
 * The part of `el` that shows in its figure, measured from the figure's top
 * and from `x0` in the window; null when none of it shows.
 */
function showing(
  el: Element,
  clips: Array<Element>,
  h: DOMRect,
  x0: number,
  /**
   * Whether the figure's own box cuts the part off. It does for a card's
   * note; it does not for a pin: a figure dragged wider than the page's
   * column reaches out of its `<figure>` on both sides, and an outline cut
   * to that box stopped short of its part (Leo, 2026-11-29: "these outlines
   * arent resizing exactly right").
   */
  boxed = true
): Rect | null {
  const p = el.getBoundingClientRect()
  let l = boxed ? Math.max(p.left, h.left) : p.left
  let t = boxed ? Math.max(p.top, h.top) : p.top
  let r = boxed ? Math.min(p.right, h.right) : p.right
  let b = boxed ? Math.min(p.bottom, h.bottom) : p.bottom
  for (const box of clips) {
    const c = box.getBoundingClientRect()
    l = Math.max(l, c.left)
    t = Math.max(t, c.top)
    r = Math.min(r, c.right)
    b = Math.min(b, c.bottom)
  }
  if (!el.isConnected || r - l < 4 || b - t < 4) return null
  return [
    Math.round(l - x0),
    Math.round(t - h.top),
    Math.round(r - l),
    Math.round(b - t),
  ]
}

/** A gutter this wide beside the figure takes the notes' cards. */
const ROOM = 196
/** The room a card needs beside its part (`NoteLayer`'s card and lead). */
const BESIDE = 276
/** How far under its figure a gutter's column of cards may run. */
const SLACK = 480

type Geometry = {
  left: number
  width: number
  height: number
  /** The figure's own edges in the layer, where the layer has gutters. */
  figure?: { left: number; width: number }
  rects: Array<Rect | null>
}

/**
 * The notes' layer, drawn in the figure's element at the page's own size
 * (the figure itself is scaled). Where the window has room beside the
 * figure, the layer is as wide as the window and the cards go in the
 * gutter, with an arrow to the part; where it has not, a card is set
 * beside its part, inside the figure. Each part is measured every frame
 * while its note is up, since a figure moves under its notes: it narrows,
 * its menus open, its page scrolls. A part that has left the figure's
 * sight takes its note with it.
 */
export function FigureNotes({
  noted,
  inside = false,
}: {
  noted: Noted
  /**
   * The cards keep to the figure whatever room the window has beside it
   * (`cards` on a note sink: a figure on the Stage, whose neighbor is the
   * lists' column).
   */
  inside?: boolean
}) {
  const { host, items } = noted
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  useEffect(() => {
    let frame = 0
    let last = ""
    const clips = items.map(({ el }) => clipsOf(el, host))
    const others = items.map(({ or }) => (or ? clipsOf(or, host) : []))
    // With the guided tour off every figure on screen shows its notes, so
    // a figure's column of cards stops short of the next figure's top,
    // where that figure's own start.
    const figures = noted.still
      ? Array.from(document.querySelectorAll("figure"))
      : []
    const measure = () => {
      frame = requestAnimationFrame(measure)
      const h = host.getBoundingClientRect()
      const window_ = document.documentElement.clientWidth
      const gutters = !inside && Math.max(h.left, window_ - h.right) >= ROOM
      // The layer's own left edge and top, in the window.
      const x0 = gutters ? 0 : h.left
      const rects = items.map(
        ({ el, or }, i) =>
          showing(el, clips[i], h, x0) ??
          (noted.still && or ? showing(or, others[i], h, x0) : null)
      )
      let reach = h.height + SLACK
      for (const other of figures) {
        const top = other.getBoundingClientRect().top - h.top
        if (other !== host && top >= h.height - 1)
          reach = Math.min(reach, Math.max(h.height, top - 24))
      }
      const next: Geometry = gutters
        ? {
            left: -Math.round(h.left),
            width: window_,
            height: Math.round(reach),
            figure: { left: Math.round(h.left), width: Math.round(h.width) },
            rects,
          }
        : {
            left: 0,
            width: Math.round(h.width),
            height: Math.round(h.height),
            rects,
          }
      const key = JSON.stringify(next)
      if (key === last) return
      last = key
      setGeometry(next)
    }
    frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [host, items, noted.still, inside])

  if (!geometry) return null
  const notes = items.flatMap(({ note }, i) => {
    const rect = geometry.rects.at(i)
    if (!rect) return []
    // Kept to the figure, a card beside a part that leaves no room at
    // either side (a row across the whole figure) would lie over the part
    // itself: it goes under the part, or over it, whichever has more room.
    const [x, y, w, h] = rect
    const side =
      inside && Math.max(x, geometry.width - x - w) < BESIDE
        ? geometry.height - y - h >= y
          ? ("bottom" as const)
          : ("top" as const)
        : undefined
    return [{ note: { ...note, on: rect, ...(side && { side }) }, rect }]
  })
  return (
    <div
      className="fig-notes"
      data-leaving={noted.leaving || undefined}
      data-still={noted.still || undefined}
      style={{
        left: geometry.left,
        width: geometry.width,
        height: geometry.height,
      }}
    >
      <NoteLayer
        notes={notes}
        s={1}
        origin={[0, 0]}
        desk={[geometry.width, geometry.height]}
        browser={geometry.figure}
        list={false}
        nav={noted.nav}
      />
    </div>
  )
}

/**
 * The way to a figure's note before and the one after, under the figure's
 * bottom right corner, outside it (Leo, 2026-12-03: "move the annotation
 * note left right arrow to be outside preview, maybe bottom right of
 * preview (this is so users dont have to chase down the option to go to
 * the next)"). Two chevrons after the note's number, in one place for as
 * long as the figure's tour is on screen, whichever note is up and between
 * notes too. Until that day they were on each note's card, which is in a
 * different place for every note. They sit under the middle of the figure
 * (they were under its right corner for a few hours), and the pointer on
 * them is the visitor's turn, as the pointer in the figure is: the demo
 * cursor leaves, and comes back when the pointer goes ("hovering this
 * should disrupt demo cursor just like hovering over the preview itself
 * does"). A press on a chevron brings the tour back at that note, which
 * then stays up for as long as the pointer stays on them. Styled by
 * `.fig-pager` in src/plasmic.css.
 */
export function NotePager({ nav }: { nav: NoteNav }) {
  const two = (n: number) => String(n).padStart(2, "0")
  return (
    <div
      className="fig-pager"
      role="group"
      aria-label="Demo steps"
      onPointerEnter={(e) => e.pointerType === "mouse" && nav.enter?.()}
      onPointerLeave={(e) => e.pointerType === "mouse" && nav.leave?.()}
    >
      {/* (00 before the cursor has told its first note.) */}
      {nav.at !== undefined && nav.of ? (
        <span>
          {two(nav.at)} / {two(nav.of)}
        </span>
      ) : null}
      <button
        type="button"
        aria-label="Previous step"
        disabled={!nav.prev}
        onClick={() => nav.prev?.()}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next step"
        disabled={!nav.next}
        onClick={() => nav.next?.()}
      >
        ›
      </button>
    </div>
  )
}

/** A figure's notes, all of them, each with its part where that is there. */
export type Listed = {
  /** The `<figure>` they are set out in. */
  host: HTMLElement
  items: Array<{ note: FigureNote; el: Element | null }>
}

/**
 * A figure's notes set out all at once, for a visitor who has the guided
 * tour off, or asks for reduced motion (Leo, 2026-11-29: "toggled off
 * should show all the notes at once neatly"): each part a note is of is
 * outlined on the figure with the note's number, and the notes are a
 * numbered list under the figure, in the page's own flow, so nothing lies
 * over the figure or over the next one. (Before, the cards of every figure
 * on screen were laid in the gutters together, their arrows crossing, and
 * over the figures themselves where the window had no gutters.)
 *
 * The list is always there, on screen or off, so the page does not jump as
 * it scrolls; the parts are measured only while the figure is on screen.
 */
export function FigureNoteList({ listed }: { listed: Listed }) {
  const { host, items } = listed
  const [rects, setRects] = useState<Array<Rect | null>>([])
  useEffect(() => {
    let frame = 0
    let last = ""
    const clips = items.map(({ el }) => (el ? clipsOf(el, host) : []))
    const measure = () => {
      frame = requestAnimationFrame(measure)
      const h = host.getBoundingClientRect()
      const next = items.map(({ el }, i) =>
        el ? showing(el, clips[i], h, h.left, false) : null
      )
      const key = JSON.stringify(next)
      if (key === last) return
      last = key
      setRects(next)
    }
    const watcher = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      if (entries[entries.length - 1].isIntersecting)
        frame = requestAnimationFrame(measure)
    })
    watcher.observe(host)
    return () => {
      watcher.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [host, items])

  return (
    <>
      <div aria-hidden className="fig-pins">
        {items.map(({ note }, i) => {
          const rect = rects.at(i)
          return (
            rect && (
              <span
                key={i}
                className="fig-pin-box"
                data-kind={note.kind}
                style={{
                  left: rect[0],
                  top: rect[1],
                  width: rect[2],
                  height: rect[3],
                }}
              >
                <span className="fig-pin">{i + 1}</span>
              </span>
            )
          )
        })}
      </div>
      <ol className="fig-list">
        {items.map(({ note }, i) => (
          <li key={i} data-kind={note.kind}>
            <span aria-hidden className="fig-pin">
              {i + 1}
            </span>
            <div>
              <span className="fig-list-title">{note.title}</span>
              <p>{note.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
