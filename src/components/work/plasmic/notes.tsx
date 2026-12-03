import { Fragment, useLayoutEffect, useRef, useState } from "react"
import { TbChevronLeft, TbChevronRight } from "react-icons/tb"
import type { Note, Rect, Side } from "@/components/work/plasmic/types"

/**
 * The way from a note to the ones before and after it, where whoever is
 * telling the notes can go to another (Leo, 2026-12-02: "can
 * notes/annotations have little left right chevrons so i can jump to the
 * last or the next"): two small chevrons at the card's top left, over its
 * title ("the chevrons collide, they can be top left": beside the title,
 * at the right, a long title ran under them). `prev`
 * or `next` is null where there is none; `hold` keeps the note up while
 * the pointer is on its card.
 */
export type NoteNav = {
  prev: (() => void) | null
  next: (() => void) | null
  hold: (on: boolean) => void
}

/** A note's width, in the page's pixels. */
const CARD = 232
/** The leader from the box to its note. */
const LEAD = 28
/** In a gutter: the least a note can be wide, its gap from the browser, and
    from the window's edge; and how far down a card its line meets it. */
const MIN = 140
const EDGE = 12
const MEET = 20
/**
 * How a note is drawn. With this on (Leo, 2026-11-22, who first asked for
 * "curved lines and more handwritten font being scribble animated
 * written", then for clean lines, then for Inter alone): the note's words
 * in Inter, coming in a word at a time, on a card, with a clean arrow
 * curving from the card to its part's clean outline; a card that is right
 * beside its part is set against the outline with no arrow at all. Set to
 * false, a note is a title over Paper Mono on a straight line, as it was
 * first.
 */
const HAND = true as boolean
const GAP = HAND ? 44 : 20
/** Between two notes in one gutter. */
const APART = HAND ? 18 : 8
/** A card this near its part's outline is set against it, with no arrow;
    and how far from the outline it then sits. */
const NEAR = 76
const AGAINST = 9

type Box = { left: number; top: number; width: number; height: number }
type Placed = {
  note: Note
  more?: string
  box: Box
  /** In a gutter, the side it is on. */
  gutter: "left" | "right" | null
  side: Side
  x: number
  y: number
  width: number
  height: number
}

/**
 * The scene's notes, at the page's own size over a picture drawn at scale
 * `s` whose top left is at `origin` in a box of size `desk`. Each note
 * outlines its part of the picture: directions in red, as redlines are,
 * how Plasmic works in the accent blue, and discoveries in green.
 *
 * Where the window has room beside the browser, the notes are in its
 * gutters (Leo, 2026-11-22), level with their parts where they can be,
 * and drawn by hand (`HAND`): a loop round the part, an arrow curving to
 * it across whatever of the product lies between, and the words written
 * on the desktop.
 * A gutter something else is in (`taken`: the states' window, the change
 * card) is left to it. Where neither gutter has room, a note is a card
 * beside its part, on the side asked for or the roomier one. Notes in one
 * column are kept from overlapping. In a box narrower than a tablet the
 * notes are a list under the picture, each numbered on its part.
 */
export function NoteLayer({
  notes,
  s,
  origin,
  desk,
  browser,
  taken,
  under,
  fly = 0,
  view = "",
  quick = false,
  list = true,
  nav,
}: {
  /** A way to the notes before and after the one showing (`NoteNav`). */
  nav?: NoteNav
  /** Each note with the box its part takes up, in the app's pixels. */
  notes: Array<{
    note: Note
    rect: Rect
    /** Where a press on the part goes for more of it, said under the note. */
    more?: string
  }>
  s: number
  origin: [number, number]
  desk: [number, number]
  /** The browser's left edge and width, in the desk's pixels; without
      it (a picture with no gutters) a note is beside its part. */
  browser?: { left: number; width: number }
  taken?: { left?: boolean; right?: boolean }
  /** A gutter whose top is something else's: its notes start under this. */
  under?: { left?: number; right?: number }
  /** While the picture is moving under the notes (ms): those that stay
      up move with their parts; otherwise a note is simply where it is. */
  fly?: number
  /** Which view of the picture this is: an arrow that stays up through a
      change of view is drawn again, to where its part now is. */
  view?: string
  /** Asked for by the visitor's pointer: it comes up at once, with none
      of the order a beat's notes come in in. */
  quick?: boolean
  /** False where a narrow box's notes are not to be a numbered list under
      the picture (the docs' figures, which show one note at a time). */
  list?: boolean
}) {
  // A note's height as drawn, by its words and width (an estimate until
  // it has been drawn once).
  const [heights, setHeights] = useState<Record<string, number>>({})
  const layer = useRef<HTMLDivElement>(null)
  const keys = notes.map((n) => n.note.text).join("\n")
  const deskWidth = desk[0]
  const browserLeft = browser?.left
  useLayoutEffect(() => {
    const els = layer.current?.querySelectorAll<HTMLElement>("[data-note]")
    if (!els?.length) return
    const observer = new ResizeObserver((entries) => {
      setHeights((was) => {
        let next = was
        for (const { target } of entries) {
          const el = target as HTMLElement
          const key = el.dataset.note ?? ""
          if (next[key] === el.offsetHeight) continue
          if (next === was) next = { ...was }
          next[key] = el.offsetHeight
        }
        return next
      })
    })
    for (const el of els) observer.observe(el)
    return () => observer.disconnect()
  }, [keys, deskWidth, browserLeft])

  if (!notes.length) return null
  const [ox, oy] = origin
  const [dw, dh] = desk
  const narrow = list && dw < 768

  const room = {
    left: !browser || taken?.left ? 0 : browser.left,
    right: !browser || taken?.right ? 0 : dw - browser.left - browser.width,
  }
  const fits = {
    left: room.left >= MIN + GAP + EDGE,
    right: room.right >= MIN + GAP + EDGE,
  }
  const edges = browser ?? { left: 0, width: dw }
  const middle = edges.left + edges.width / 2

  const placed: Array<Placed> = notes.map(({ note, rect, more }) => {
    const [x, y, w, h] = rect
    const box = {
      left: Math.round(ox + x * s),
      top: Math.round(oy + y * s),
      width: Math.round(w * s),
      height: Math.round(h * s),
    }
    const near = box.left + box.width / 2 < middle ? "left" : "right"
    const far = near === "left" ? "right" : "left"
    const gutter = narrow ? null : fits[near] ? near : fits[far] ? far : null
    const width = gutter ? Math.min(CARD, room[gutter] - GAP - EDGE) : CARD

    const roomLeft = box.left
    const roomRight = dw - (box.left + box.width)
    const beside = CARD + LEAD + 8
    const want: Side =
      note.side ??
      (roomRight >= CARD + LEAD + 16 || roomRight >= roomLeft
        ? "right"
        : "left")
    // A side asked for that has no room (a narrower window) gives way to
    // the other, where there is.
    const side: Side =
      want === "right" && roomRight < beside && roomLeft >= beside
        ? "left"
        : want === "left" && roomLeft < beside && roomRight >= beside
          ? "right"
          : want
    const chars = Math.max(8, Math.floor((width - 48) / 7.2))
    const guess = 48 + 22 + Math.ceil(note.text.length / chars) * 20
    const height = heights[keyOf(note, width)] ?? guess
    return { note, more, box, gutter, side, width, height, x: 0, y: 0 }
  })

  // In a gutter: each card's title level with its part's middle, then the
  // column pushed apart, and back up from the desk's foot.
  for (const side of ["left", "right"] as const) {
    const column = placed
      .filter((p) => p.gutter === side)
      .sort(
        (a, b) => a.box.top + a.box.height / 2 - (b.box.top + b.box.height / 2)
      )
    for (const [i, p] of column.entries()) {
      p.x =
        side === "left"
          ? edges.left - GAP - p.width
          : edges.left + edges.width + GAP
      // Near enough to its part, it is set against the part's outline.
      if (HAND) {
        const gap =
          side === "left"
            ? p.box.left - (p.x + p.width)
            : p.x - (p.box.left + p.box.width)
        if (gap < NEAR)
          p.x =
            side === "left"
              ? p.box.left - AGAINST - p.width
              : p.box.left + p.box.width + AGAINST
      }
      p.y = Math.round(
        Math.max(under?.[side] ?? EDGE, p.box.top + p.box.height / 2 - MEET)
      )
      const prev = i > 0 ? column[i - 1] : null
      if (prev) p.y = Math.max(p.y, prev.y + prev.height + APART)
    }
    let floor = dh - EDGE
    for (const p of column.reverse()) {
      p.y = Math.min(p.y, floor - p.height)
      floor = p.y - APART
    }
  }

  // Beside its part: where each card goes, then pushed apart where they
  // would overlap.
  for (const p of placed) {
    if (p.gutter) continue
    const { box, side, height } = p
    const midY = box.top + box.height / 2
    const midX = box.left + box.width / 2
    const lead = HAND ? AGAINST : LEAD
    if (side === "right") {
      p.x = box.left + box.width + lead
      p.y = midY - height / 2
    } else if (side === "left") {
      p.x = box.left - lead - CARD
      p.y = midY - height / 2
    } else if (side === "top") {
      p.x = midX - CARD / 2
      p.y = box.top - lead - height
    } else {
      p.x = midX - CARD / 2
      p.y = box.top + box.height + lead
    }
    p.x = Math.round(Math.min(Math.max(8, p.x), dw - CARD - 8))
    p.y = Math.round(Math.min(Math.max(8, p.y), dh - height - 8))
  }
  for (const side of ["left", "right"] as const) {
    const column = placed
      .filter((p) => !p.gutter && p.side === side)
      .sort((a, b) => a.y - b.y)
    for (let i = 1; i < column.length; i++) {
      const prev = column[i - 1]
      column[i].y = Math.max(column[i].y, prev.y + prev.height + 8)
    }
  }

  // On a card with an arrow wherever there is room (the phone's list is not).
  const hand = (_: Placed) => HAND && !narrow
  return (
    <div
      ref={layer}
      className="pl-notes"
      data-narrow={narrow || undefined}
      data-quick={quick || undefined}
      style={{ "--pl-fly": `${fly}ms` } as React.CSSProperties}
    >
      {placed.map((p, i) => (
        <div
          key={narrow ? i : p.note.text}
          aria-hidden
          className="pl-note-box"
          data-kind={p.note.kind}
          style={{ ...p.box, "--pl-n": i } as React.CSSProperties}
        >
          {narrow && <span className="pl-note-num">{i + 1}</span>}
        </div>
      ))}
      {!narrow && placed.some(hand) && (
        <svg aria-hidden className="pl-ink" width={dw} height={dh}>
          {placed.filter(hand).map((p, i) => {
            const ink = arrowOf(p)
            return (
              ink && (
                <g
                  key={`${p.note.text}:${view}`}
                  data-kind={p.note.kind}
                  style={{ "--pl-n": i } as React.CSSProperties}
                >
                  <path className="pl-ink-line" pathLength={1} d={ink.line} />
                  <path className="pl-ink-head" pathLength={1} d={ink.head} />
                </g>
              )
            )
          })}
        </svg>
      )}
      {!narrow &&
        placed.map((p, i) =>
          hand(p) ? null : (
            <Leader key={i} kind={p.note.kind} points={path(p, edges)} />
          )
        )}
      {narrow ? (
        <ol className="pl-note-list">
          {placed.map(({ note }, i) => (
            <li key={i} className="pl-note" data-kind={note.kind}>
              <span className="pl-note-kind">
                {i + 1}. {note.title}
              </span>
              {note.text}
            </li>
          ))}
        </ol>
      ) : (
        placed.map((p, i) => {
          const { note, gutter, x, y, width } = p
          return hand(p) ? (
            <p
              key={note.text}
              className="pl-note pl-hand"
              data-kind={note.kind}
              data-note={keyOf(note, width)}
              data-nav={nav ? "" : undefined}
              // Under the pointer the note stays up, so its chevrons can
              // be reached and it can be read at leisure.
              onPointerEnter={nav ? () => nav.hold(true) : undefined}
              onPointerLeave={nav ? () => nav.hold(false) : undefined}
              style={
                { left: x, top: y, width, "--pl-n": i } as React.CSSProperties
              }
            >
              {nav && (
                <span className="pl-note-nav">
                  <button
                    type="button"
                    aria-label="Previous note"
                    disabled={!nav.prev}
                    onClick={() => nav.prev?.()}
                  >
                    <TbChevronLeft />
                  </button>
                  <button
                    type="button"
                    aria-label="Next note"
                    disabled={!nav.next}
                    onClick={() => nav.next?.()}
                  >
                    <TbChevronRight />
                  </button>
                </span>
              )}
              <Written
                title={note.title}
                text={note.text}
                wait={quick ? 40 : WAIT + i * 120}
              />
              {p.more && (
                <span className="pl-note-more">Press for {p.more} →</span>
              )}
            </p>
          ) : (
            <p
              key={note.text}
              className="pl-note"
              data-kind={note.kind}
              data-gutter={gutter ?? undefined}
              data-note={keyOf(note, width)}
              style={{ left: x, top: y, width }}
            >
              <span className="pl-note-kind">{note.title}</span>
              {note.text}
            </p>
          )
        })
      )}
    </div>
  )
}

/**
 * How a note's words arrive: typed (Leo, 2026-11-29: "notes/annotations
 * should look more like i'm typing them"), by a person (2026-12-02: "too
 * robotic… more natural, human, asmr, soft but crisp and bouncy").
 *
 * The rhythm is a typist's: words come in bursts, each at a tempo of its
 * own, the first letter of a word the slowest and the rest quickening; a
 * doubled letter is quick; there is a gap after a word, longer before a
 * long one and now and then for a thought, a beat after a comma, and a
 * longer one after a full stop. (It was one pace for every character,
 * varied a little, which is what read as a machine.) It averages about
 * 33ms a character; a note then stays to be read (`noteTime`).
 *
 * Each character lands with a small spring (`pl-key` in src/plasmic.css):
 * up from just under the line, a touch small, a hair past its place and
 * back, with the caret riding its right edge until the next is typed. The
 * caret blinks a couple of times where the note ends, then goes.
 *
 * The card grows with the words (Leo, 2026-12-02: "maybe the annotation
 * container should grow as the note is typed out"): the note is still laid
 * out whole, so nothing about its place or its arrow changes, but its
 * surface is drawn only as tall as the lines typed so far, and springs
 * down a line as each new one starts (`--pl-typed`, set by `Written`).
 *
 * Before this the note came into focus a character at a time from a dim,
 * soft start, with a glow at the edge (2026-11-23, "more mesmerizing, or
 * asmr"); before that its words rose in.
 */
const TYPE = {
  /** A character inside a word, in ms, before the tempo and the sway. */
  key: 21,
  /** How much a character's time varies, and a word's tempo, either way. */
  sway: 0.3,
  tempo: 0.22,
  /** A word's first and second letters, against the rest. */
  lead: [1.45, 1.1, 0.92],
  /** A doubled letter, against any other. */
  twin: 0.7,
  /** After a word: at least, and up to this much more. */
  gap: 34,
  drift: 44,
  /** More before a word of this many letters, and after every few words. */
  long: 8,
  think: 70,
  every: 5,
  pause: 60,
  /** After a comma or the like, and the end of a sentence. */
  comma: 130,
  stop: 240,
  /** Between the title and the text. */
  breath: 300,
  /** How long the caret stays, blinking, where the note ends. */
  caret: 1400,
  /** A new line's room opens this long before its first character. */
  ahead: 90,
}

/** The same unevenness every time a note is drawn: by the character's place. */
const sway = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
}

type Key = { char: string; at: number; hold: number }

/**
 * When each character of the title and of the text is typed, from `wait`,
 * and how long the caret stays behind it (until the next is). Each line is
 * its words, each word its characters.
 */
function typed(title: string, text: string, wait: number) {
  let at = wait
  let n = 0
  let w = 0
  const all: Array<Key> = []
  const run = (line: string) => {
    const words = line.split(" ")
    return words.map((word, wi) => {
      const tempo = 1 + sway(w * 3 + 1) * TYPE.tempo
      const keys = Array.from(word).map((char, i, chars) => {
        const key: Key = { char, at: Math.round(at), hold: 0 }
        all.push(key)
        const lead = TYPE.lead[Math.min(i, TYPE.lead.length - 1)]
        const twin = chars[i + 1] === char ? TYPE.twin : 1
        at += TYPE.key * tempo * lead * twin * (1 + sway(n) * TYPE.sway)
        if (",;:".includes(char)) at += TYPE.comma
        if (".?!".includes(char)) at += TYPE.stop
        n++
        return key
      })
      // The space after the word, and whatever the next word asks for.
      if (wi < words.length - 1) {
        at += TYPE.gap + TYPE.drift * Math.abs(sway(w * 7 + 5))
        if (Array.from(words[wi + 1]).length >= TYPE.long) at += TYPE.think
        if (w % TYPE.every === TYPE.every - 1) at += TYPE.pause
      }
      w++
      return keys
    })
  }
  const head = run(title)
  at += TYPE.breath
  const body = run(text)
  // The caret stays behind a character until the next one is typed.
  for (const [i, key] of all.entries())
    key.hold = i < all.length - 1 ? all[i + 1].at - key.at : TYPE.caret
  const last = all.at(-1)
  return { head, body, last, done: last ? last.at + TYPE.caret : wait }
}

/** How long a note's card waits before its first character, in ms. */
const WAIT = 260

/**
 * How long a note should stay up, in ms: the time it takes to be typed
 * out, then time to read it (Leo, 2026-12-02: "annotations arent sticking
 * around long enough to read"). A note used to be given 42ms a letter in
 * all, and the typing takes about 33 of them, so it left a second or so
 * after its last word. Now the reading starts when the typing ends: 30ms a
 * letter, and never less than two seconds.
 */
export const READ = { letter: 30, least: 2000 }
export function noteTime(title: string, text: string) {
  const typing = typed(title, text, WAIT).last?.at ?? 0
  return (
    typing + Math.max(READ.least, (title.length + text.length) * READ.letter)
  )
}

/**
 * A note's words, the title first, typed (see `TYPE`). Each character is
 * an element of its own, so it can land with its spring, and each word
 * keeps its characters together, so a line breaks between words as it
 * would. Screen readers get the words whole.
 */
function Written({
  title,
  text,
  wait,
}: {
  title: string
  text: string
  /** How long before its first character, in ms. */
  wait: number
}) {
  const { head, body, last, done } = typed(title, text, wait)
  // The card's surface grows a line at a time: where each line of the
  // laid-out note ends, and when its first character is typed.
  const mark = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const card = mark.current?.closest<HTMLElement>(".pl-note")
    if (!card) return
    const bottom = parseFloat(getComputedStyle(card).paddingBottom) || 0
    const lines: Array<{ at: number; height: number }> = []
    let top = -Infinity
    for (const el of card.querySelectorAll<HTMLElement>("[data-typed] i")) {
      const height = el.offsetTop + el.offsetHeight + bottom
      const at = Number(el.dataset.at) || 0
      // (A title is set larger than the text: a new line is one that
      // starts clearly lower, not a pixel or two.)
      if (el.offsetTop > top + 6) {
        top = el.offsetTop
        lines.push({ at, height })
      } else if (lines.length)
        lines[lines.length - 1].height = Math.max(
          lines[lines.length - 1].height,
          height
        )
    }
    if (lines.length === 0) return
    card.setAttribute("data-growing", "")
    card.style.setProperty("--pl-done", `${done}ms`)
    const grow = (height: number) =>
      card.style.setProperty("--pl-typed", `${Math.ceil(height)}px`)
    grow(lines[0].height)
    const timers = lines
      .slice(1)
      .map((line) =>
        window.setTimeout(
          () => grow(line.height),
          Math.max(0, line.at - TYPE.ahead)
        )
      )
    // Typed out: the card is its own size again, whatever becomes of it.
    timers.push(
      window.setTimeout(() => card.style.removeProperty("--pl-typed"), done)
    )
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      card.removeAttribute("data-growing")
      card.style.removeProperty("--pl-typed")
      card.style.removeProperty("--pl-done")
    }
  }, [title, text, wait, done])
  const line = (words: typeof head) =>
    words.map((word, wi) => (
      <Fragment key={wi}>
        {/* (A space is plain text between the words.) */}
        {wi > 0 && " "}
        <span className="pl-word">
          {word.map((key, i) => (
            <i
              key={i}
              data-at={key.at}
              data-last={key === last || undefined}
              style={
                {
                  "--at": `${key.at}ms`,
                  "--hold": `${Math.round(key.hold)}ms`,
                } as React.CSSProperties
              }
            >
              {key.char}
            </i>
          ))}
        </span>
      </Fragment>
    ))
  return (
    <>
      <span ref={mark} className="sr-only">
        {title}: {text}
      </span>
      <span aria-hidden className="pl-note-kind" data-typed>
        {line(head)}
      </span>
      <span aria-hidden data-typed>
        {line(body)}
      </span>
    </>
  )
}

const keyOf = (note: Note, width: number) => `${width}:${note.text}`

/**
 * A note's arrow, as paths in the desk's pixels: a line curving from the
 * card's edge nearest the part to the part's outline, and its head there.
 * A card set against its part (or over it) has none.
 */
function arrowOf(p: Placed) {
  const n = (v: number) => v.toFixed(1)
  const pad = 4
  const l = p.box.left - pad
  const t = p.box.top - pad
  const r = p.box.left + p.box.width + pad
  const b = p.box.top + p.box.height + pad
  // How far the card is from the outline, across and down (0 where they
  // lie alongside each other).
  const across = Math.max(l - (p.x + p.width), p.x - r, 0)
  const down = Math.max(t - (p.y + p.height), p.y - b, 0)
  if (across < 24 && down < 24) return null

  const where = p.gutter ?? p.side
  let x0: number
  let y0: number
  let x3: number
  let y3: number
  if (where === "right" || where === "left") {
    x0 = where === "right" ? p.x - 6 : p.x + p.width + 6
    y0 = p.y + Math.min(p.height / 2, 44)
    x3 = where === "right" ? r + 5 : l - 5
    y3 = Math.min(Math.max(y0, t + 8), b - 8)
  } else {
    x0 = p.x + p.width / 2
    y0 = where === "bottom" ? p.y - 6 : p.y + p.height + 6
    x3 = Math.min(Math.max(x0, l + 8), r - 8)
    y3 = where === "bottom" ? b + 5 : t - 5
  }
  const dx = x3 - x0
  const dy = y3 - y0
  const length = Math.hypot(dx, dy) || 1
  // The line is drawn with a swing to it (Leo, 2026-12-03: "make the
  // arrows a little thicker/bigger and their lines more wavy/expressive
  // (but smooth)"): it leaves the card to one side of the straight way,
  // crosses it, and comes in to its part from the other, one smooth S,
  // wider the longer the line is. Which side it leaves by, and how wide
  // it swings, are the note's own, from its words, so two arrows beside
  // each other are not copies and a note's arrow is the same every time.
  // Until that day it was a slight bow to one side.
  let seed = 0
  for (const ch of p.note.text) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const turn = seed % 2 ? 1 : -1
  const reach = 0.85 + ((seed >>> 3) % 31) / 100
  // Some arch instead (Leo, later that day: "i like the wavy annotation
  // arrows, but they should also arch sometimes too"): about two in five
  // bow to one side the whole way, a little further out than an S swings.
  const arch = (seed >>> 8) % 5 < 2
  const swing =
    Math.min(arch ? 66 : 58, (arch ? 16 : 14) + length * (arch ? 0.24 : 0.2)) *
    reach *
    turn
  const ux = -dy / length
  const uy = dx / length
  const far = arch ? 0.9 : -0.85
  const c1x = x0 + dx * 0.28 + ux * swing
  const c1y = y0 + dy * 0.28 + uy * swing
  const c2x = x0 + dx * 0.72 + ux * swing * far
  const c2y = y0 + dy * 0.72 + uy * swing * far
  const line = `M${n(x0)},${n(y0)} C${n(c1x)},${n(c1y)} ${n(c2x)},${n(c2y)} ${n(x3)},${n(y3)}`

  // The head: two strokes back from the end, either side of the way in.
  const way = Math.atan2(y3 - c2y, x3 - c2x)
  const back = (side: number) =>
    `${n(x3 - Math.cos(way + side) * 12)},${n(y3 - Math.sin(way + side) * 12)}`
  const head = `M${back(0.52)} L${n(x3)},${n(y3)} L${back(-0.52)}`
  return { line, head }
}

/**
 * The corners of a note's line, from its part to its card. To a gutter:
 * out from the part's edge at its middle, a turn in the gap beside the
 * browser where the card has been pushed up or down, and in to the card's
 * near edge. To a card beside the part: an elbow halfway between them.
 */
function path(
  p: Placed,
  browser: { left: number; width: number }
): Array<[number, number]> {
  const { box, gutter, side, x, y, width, height } = p
  if (gutter) {
    const y1 = Math.round(box.top + box.height / 2)
    const x1 = gutter === "left" ? box.left : box.left + box.width
    const turn =
      gutter === "left"
        ? browser.left - GAP / 2
        : browser.left + browser.width + GAP / 2
    const end = gutter === "left" ? x + width : x
    const y2 = Math.min(Math.max(y1, y + 12), y + height - 12)
    return [
      [x1, y1],
      [turn, y1],
      [turn, y2],
      [end, y2],
    ]
  }
  if (side === "right" || side === "left") {
    const x1 = side === "right" ? box.left + box.width : box.left
    const y1 = box.top + box.height / 2
    const x2 = side === "right" ? x : x + CARD
    const y2 = Math.min(Math.max(y1, y + 10), y + height - 10)
    return [
      [x1, y1],
      [(x1 + x2) / 2, y1],
      [(x1 + x2) / 2, y2],
      [x2, y2],
    ]
  }
  const x1 = box.left + box.width / 2
  const y1 = side === "top" ? box.top : box.top + box.height
  const x2 = Math.min(Math.max(x1, x + 10), x + CARD - 10)
  const y2 = side === "top" ? y + height : y
  return [
    [x1, y1],
    [x1, (y1 + y2) / 2],
    [x2, (y1 + y2) / 2],
    [x2, y2],
  ]
}

/** A note's line, starting in a dot on its part. */
function Leader({
  kind,
  points,
}: {
  kind: Note["kind"]
  points: Array<[number, number]>
}) {
  const left = Math.min(...points.map((q) => q[0]))
  const top = Math.min(...points.map((q) => q[1]))
  const w = Math.max(1, Math.max(...points.map((q) => q[0])) - left)
  const h = Math.max(1, Math.max(...points.map((q) => q[1])) - top)
  // Half a pixel in, so a 1px line falls on whole pixels.
  const at = ([px, py]: [number, number]) =>
    `${Math.round(px - left) + 4.5},${Math.round(py - top) + 4.5}`
  const [first] = points
  return (
    <svg
      aria-hidden
      className="pl-leader"
      data-kind={kind}
      style={{
        left: Math.round(left) - 4,
        top: Math.round(top) - 4,
        width: w + 9,
        height: h + 9,
      }}
    >
      <polyline points={points.map(at).join(" ")} />
      <circle
        cx={Math.round(first[0] - left) + 4.5}
        cy={Math.round(first[1] - top) + 4.5}
        r="2.5"
      />
    </svg>
  )
}
