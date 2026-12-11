import { noteTime } from "@/components/work/plasmic/notes"
import type { NoteNav } from "@/components/work/plasmic/notes"
import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  FigureNoteList,
  FigureNotes,
  NotePager,
} from "@/components/work/claude/figure-notes"
import { useFigurePrefs } from "@/components/work/claude/figure-prefs"
import { useFrame } from "@/components/work/claude/frame"
import { useNoteSink } from "@/components/work/claude/note-sink"
import type {
  FigureNote,
  Listed,
  Noted,
} from "@/components/work/claude/figure-notes"
import { cn } from "@/lib/utils"
import { Spotlight } from "@/components/work/claude/spotlight"

/**
 * One thing for the demo cursor to try: go to an element of the figure, rest
 * on it as if hovering, and perhaps click it.
 */
export type DemoStep = {
  /**
   * A step outside the figure, for whatever holds it to do (the Stage:
   * `reach` on its note sink, with this name): the cursor goes out of the
   * figure to something there, a tab or a theme dot, and presses it.
   * `on` is not looked for. Skipped where nothing takes it.
   */
  out?: string
  /**
   * The name of the stretch of steps that begins here: one of the things
   * a figure shows in turn (the Stage names them at its top left, marks
   * the one the cursor is on, and sends the cursor to one that is pressed:
   * `stop` and `jumps` on its note sink).
   */
  stop?: string
  /**
   * A selector inside the figure. A step whose element is missing, hidden,
   * disabled (`aria-disabled`), or out of the figure's sight (scrolled out of a page that scrolls
   * inside it) is skipped; of several matches, the first in sight is used.
   * An element cut off by a box that scrolls inside the figure (a phone's
   * list) is scrolled back into view first, and a step with a `note` takes
   * one that is out of sight altogether if scrolling can bring it back.
   */
  on: string
  /** Narrows `on` to the element whose text starts with this. */
  text?: string
  /** Which of the matches to use, counting from 0; the first by default. */
  nth?: number
  /**
   * Click it. "open" and "close" only click a control that is not yet in that
   * state (`aria-expanded`), so a menu the visitor left open is not flipped.
   */
  click?: true | "open" | "close"
  /**
   * Drag it to this value. For a slider-like control (the grips of a
   * `Resizable`): the value moves there from the control's `aria-valuenow`,
   * sent to it as `demo-drag` events, and the cursor rides along. A drag
   * to where the control already is is skipped.
   */
  drag?: number
  /**
   * Scroll it, as a wheel would, to this far down what it holds, from 0 to
   * 100, with the cursor resting on it. Skipped where it has nothing to
   * scroll.
   */
  scroll?: number
  /**
   * Type this into it: a text field, or a box with one inside. The field is
   * not really focused (that would take the visitor's focus); its box is
   * marked `data-state="focus"`, which the system's fields style the same
   * way. What a field held before comes back when the steps start over, or
   * when the cursor leaves.
   */
  type?: string
  /**
   * Where on it to rest, as fractions of its width and height. Without this
   * the cursor picks a spot a little off its middle. With `click`, the click
   * carries that spot (`clientX`, `clientY`), as a real one does, for a
   * control that acts on where it is pressed, like an audio player's bar.
   */
  at?: [x: number, y: number]
  /**
   * Only go there and wait: the element is not marked as hovered or told
   * the pointer has come. With `at`, a way to rest on a figure's empty
   * middle between two things, so everything shows at rest.
   */
  idle?: true
  /** How long to rest on it, in ms. */
  rest?: number
  /**
   * The parts this step is about, as a selector: the rest of the figure is
   * dimmed round them for as long as the step plays (`Spotlight`), so a
   * figure that shows several things in one page can pick each out in
   * turn. Like a step with a note, it may take an element out of sight, if
   * scrolling can bring it back.
   */
  spot?: string
  /**
   * The figure's story at this step: a note beside the figure, on this
   * step's element (or `note.on`), which comes up once the step is done
   * and stays long enough to read, the cursor resting there meanwhile.
   */
  note?: FigureNote
}

// The figures on screen whose cursors have a story to tell. Only one of
// them speaks at a time, the one nearest the middle of what shows of the
// page under the docs' bar: two stories at once are hard to keep up with.
// The others' cursors still play, without their notes.
const tellers = new Set<Element>()
// A figure whose chevrons the visitor has pressed or pointed at speaks,
// wherever it is in the window, until it goes off screen.
let chosen: Element | null = null
const leads = (root: Element) => {
  if (chosen && tellers.has(chosen)) return chosen === root
  const top =
    document.querySelector("[data-docs-bar]")?.getBoundingClientRect().bottom ??
    0
  const middle = (Math.max(0, top) + window.innerHeight) / 2
  let lead: Element | null = null
  let least = Infinity
  for (const el of tellers) {
    const box = el.getBoundingClientRect()
    const off =
      box.top <= middle && box.bottom >= middle
        ? 0
        : Math.min(Math.abs(box.top - middle), Math.abs(box.bottom - middle))
    if (off < least) {
      least = off
      lead = el
    }
  }
  return lead === root
}

/**
 * How long a note stays up: typed out, then read (`noteTime`: it left too
 * soon after its last word; Leo, 2026-12-02).
 */
const readTime = (note: FigureNote) => noteTime(note.title, note.text)

// The cursor's shapes: the system's arrow, and what a real pointer turns into
// over something to press, a text field and a control dragged sideways. The
// pictures are vectors of the macOS cursors from the Figma Community file
// "Vector macOS cursors" (Leo, 2026-11-19: "lets use the cursors from
// here"), kept as files in public/cursors with a note of their source. Their
// sizes and hot spots are set in src/claude-ds.css. (Two sets came before
// them that day: macOS-style pictures with a soft shadow from the
// apple_cursor project, and a flat set from the site's icons.)
const SHAPES = ["arrow", "pointer", "text", "ew-resize"] as const
type Shape = (typeof SHAPES)[number]

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** A CSS `cubic-bezier()` easing as a function of time (0 to 1). */
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const at = (s: number, a: number, b: number) =>
    3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s ** 2 * b + s ** 3
  return (t: number) => {
    let lo = 0
    let hi = 1
    let s = t
    for (let i = 0; i < 24; i++) {
      const x = at(s, x1, x2)
      if (Math.abs(x - t) < 1e-5) break
      if (x < t) lo = s
      else hi = s
      s = (lo + hi) / 2
    }
    return at(s, y1, y2)
  }
}
const ease = bezier(0.45, 0, 0.2, 1)
const easeOut = bezier(0, 0, 0.58, 1)

/**
 * Calls `draw` once a frame for `ms`, with the time as a fraction (0 to 1),
 * until it is done or `live` says to stop. The cursor is moved this way, from
 * script, not with animations: an element being animated is drawn on a layer
 * of its own, and in Safari that lifts the scaled figure around it onto one
 * too, so the figure's text was drawn a fraction of a pixel off while the
 * cursor moved, and came back when it stopped.
 */
const everyFrame = (
  ms: number,
  draw: (t: number) => void,
  live: () => boolean
) =>
  new Promise<void>((done) => {
    const t0 = performance.now()
    const tick = (now: number) => {
      if (!live()) return done()
      const t = Math.min(1, (now - t0) / ms)
      draw(t)
      if (t < 1) requestAnimationFrame(tick)
      else done()
    }
    requestAnimationFrame(tick)
  })

/**
 * A small cursor that tries a figure out by itself: it travels between the
 * figure's own controls, hovers them, clicks them, types in them and drags
 * them, so menus open, tabs change, fields fill and a figure resizes as they
 * would for a visitor, then starts over.
 *
 * It is a guest. The moment the visitor's own pointer (or keyboard focus)
 * enters the figure it leaves, and it comes back a little after they go; on
 * a touch screen a tap in the figure sends it away for a few seconds. It
 * only plays while the figure is on screen, and not for anyone who prefers
 * reduced motion. When it comes back it carries on from the step it was
 * sent away at, not from the start (Leo, 2026-11-23: after a visitor
 * clicks around and goes, "that figure story and demo cursor should
 * resume"); a step whose element is no longer there is skipped, as ever.
 *
 * Its steps can tell the figure's story (`note`): a card beside the figure
 * with an arrow to the step's element (`FigureNotes`), up while the cursor
 * rests there, and gone when the cursor moves on or the visitor comes in.
 * Under reduced motion, where no cursor plays, the notes of everything in
 * the figure as it stands all show while it is on screen.
 *
 * A pretend pointer cannot make `:hover` match, so the element it rests on
 * is marked `data-state="hover"`, which the system's controls style the same
 * way, and is sent the pointer events of a real one arriving, so a menu that
 * opens on hover opens. Its clicks are real ones. It changes shape as a real
 * pointer does: a hand over a button or a link, an I-beam in a text field,
 * sideways arrows on a grip.
 *
 * In a figure with a frame (a `figure` `Specimen`: `FrameContext`) the
 * cursor is drawn in the frame and not in the figure's box, which clips: so
 * it can go to the grips on the figure's border, which are in the frame
 * too, and ride one as the figure narrows. The frame is then also where the
 * visitor is watched for, so a pointer on a grip counts as in the figure.
 */
export function DemoCursor({
  steps,
  spotlight,
  spotUntil = 2,
  onRound,
  className,
  children,
}: {
  steps: Array<DemoStep>
  /**
   * The parts the figure is about, where it shows them in a preview of
   * their page, as a selector: the rest of the preview is dimmed round
   * them as each round of steps starts (`Spotlight`).
   */
  spotlight?: string
  /** The step (from 0) the cursor sets off for as the dimming lifts. */
  spotUntil?: number
  /** Told as each round of steps starts from the first (0, 1, 2…), before
   *  its first step: a figure that shows something new each round. */
  onRound?: (round: number) => void
  className?: string
  children: React.ReactNode
}) {
  const figure = useRef<HTMLDivElement>(null)
  const rounds = useRef({ n: 0, tell: onRound })
  useEffect(() => {
    rounds.current.tell = onRound
  })
  // Whether the parts the figure is about are picked out (`spotlight`),
  // and the element the veil covers.
  const [spotted, setSpotted] = useState(false)
  // What is picked out: the figure's `spotlight`, or a step's `spot` (kept
  // while the veil fades out).
  const [lit, setLit] = useState<string | Element>(spotlight ?? "")
  const [veiled, setVeiled] = useState<HTMLDivElement | null>(null)
  const own = useCallback((el: HTMLDivElement | null) => {
    figure.current = el
    setVeiled(el)
  }, [])
  const cursor = useRef<HTMLSpanElement>(null)
  const frame = useFrame().el
  // The notes showing beside the figure, set from the cursor's own loop.
  const [noted, setNoted] = useState<Noted | null>(null)
  // The way between this figure's steps (`NotePager`), under the figure:
  // there for as long as the figure has a cursor, on screen or off, and
  // between notes too, so it is always in one place.
  const [pager, setPager] = useState<{
    host: HTMLElement
    nav: NoteNav
  } | null>(null)
  // The bar's settings (figure-prefs.ts): whether the cursor plays, and
  // whether the notes show. Not guided, or under reduced motion: no cursor,
  // and the notes of the figure being read all at once.
  const prefs = useFigurePrefs()
  // Inside a sink (note-sink.ts) the notes go there, not beside the
  // figure, and the tour and its notes are on whatever the settings say.
  const sink = useNoteSink()
  const guided = sink ? !sink.still : prefs.guided
  const notes = sink ? !sink.quiet : prefs.notes
  useEffect(() => {
    if (sink && noted && !noted.leaving)
      sink.tell(noted.items.map((item) => item.note))
  }, [sink, noted])
  // A holder that keeps every note beside the figure for good (the Stage)
  // takes them as the figure mounts.
  const pinsTo = sink?.pins
  useEffect(() => {
    pinsTo?.(
      steps.flatMap((step) =>
        step.note
          ? [
              {
                title: step.note.title,
                text: step.note.text,
                on: step.note.on ?? step.on,
              },
            ]
          : []
      )
    )
  }, [pinsTo, steps])
  const [listed, setListed] = useState<Listed | null>(null)

  useEffect(() => {
    const root = figure.current
    const tip = cursor.current
    if (!root || !tip) return
    // The cursor's ground: where it is drawn and measured from, and where
    // the visitor is watched for.
    const stage = frame ?? root
    // The notes are drawn in the figure's own element, outside its scaled
    // box, at the page's size.
    const host = root.closest("figure")
    let fading = 0
    const say = (items: Noted["items"], still = false, nav?: NoteNav) => {
      window.clearTimeout(fading)
      if (host && items.length) setNoted({ host, items, still, nav })
    }
    // A note leaves with a short fade, then is taken away.
    const hush = () => {
      window.clearTimeout(fading)
      setNoted((now) => (now ? { ...now, leaving: true } : now))
      fading = window.setTimeout(() => setNoted(null), 200)
    }
    const partOf = (note: FigureNote, el: Element) =>
      (note.on ? root.querySelector(note.on) : null) ?? el
    if (
      !guided ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // No cursor. With the annotations on, every note of every figure on
      // screen shows at once, as the cards they are when the cursor tells
      // them, in the gutters with an arrow each, or as a numbered list
      // under the figure where the window has no gutter (Leo, 2026-11-29:
      // "keep arrows and annotation cards in gutters or overlaid when
      // guided tour is off"; 2026-12-04: "if guided tours are off, i should
      // still see all annotations, floating or off to the side or under").
      // Until then only the figure nearest the middle of the window showed
      // its notes, and a note of a part that only shows once something is
      // pressed had no card. Each figure's cards keep to its own stretch of
      // the gutter, down to the next figure (`FigureNotes`), so two
      // figures' cards do not lie over each other.
      if (sink) {
        sink.tell(steps.flatMap((step) => (step.note ? [step.note] : [])))
        return
      }
      if (!notes || !host || !steps.some((step) => step.note)) return
      // Each note with its part as the figure stands. A part that only
      // shows once something is pressed gives way to what the step
      // presses, and that to the figure itself (`or`, where the part is
      // there but out of sight).
      const found = () =>
        steps.flatMap((step) => {
          if (!step.note) return []
          const pressed = Array.from(root.querySelectorAll(step.on))
            .filter(
              (match) =>
                !step.text || match.textContent.trim().startsWith(step.text)
            )
            .at(step.nth ?? 0)
          const part = step.note.on ? root.querySelector(step.note.on) : null
          const el = part ?? pressed ?? root
          return [{ note: step.note, el, or: root }]
        })
      // Where the window has no gutter beside the figure (a phone, a
      // tablet, a narrow window), several cards over a figure lie over its
      // parts and over each other: there the notes are a numbered list
      // under it (`FigureNoteList`). Judged again as the window resizes.
      const listing = () =>
        found().map(({ note, el }) => ({
          note,
          el: el === root ? null : el,
        }))
      const roomy = () => {
        const box = host.getBoundingClientRect()
        const width = document.documentElement.clientWidth
        return Math.max(box.left, width - box.right) >= 196
      }
      let mode: "cards" | "list" | null = null
      let inView = false
      const place = () => {
        const next = roomy() ? "cards" : "list"
        if (next === mode) return
        mode = next
        if (mode === "list") {
          window.clearTimeout(fading)
          setNoted(null)
          setListed({ host, items: listing() })
        } else {
          setListed(null)
          if (inView) say(found(), true)
        }
      }
      const still = new IntersectionObserver((entries) => {
        inView = entries[entries.length - 1].isIntersecting
        if (mode === "list") setListed({ host, items: listing() })
        else if (inView) say(found(), true)
        else hush()
      })
      place()
      still.observe(root)
      window.addEventListener("resize", place)
      return () => {
        still.disconnect()
        window.removeEventListener("resize", place)
        window.clearTimeout(fading)
        setNoted(null)
        setListed(null)
        setPager(null)
      }
    }
    const arrow = tip.firstElementChild
    if (!arrow) return

    // Where the cursor is, in the stage's own (unscaled) pixels.
    let at = { x: 0, y: 0 }
    let shown = false
    // Each trip holds the number it started with; a newer number (another
    // trip, or the cursor put at rest) ends it.
    let trip = 0
    let hovered: Element | null = null
    // Each run holds the number it started with; a newer number ends it.
    let run = 0
    let playing = false
    let inView = false
    let visitor = false
    // The visitor has just left the figure.
    let away = false
    let comeback = 0
    // The pointer is on the chevrons under the figure (`NotePager`).
    let onPager = false
    // The mouse is in the figure.
    let inStage = false
    // The step to carry on from when it comes back.
    let resume = 0
    // Going to another note (a note's chevrons; `jump`): the steps before
    // this one are hurried through, with nothing shown or waited for.
    let until = -1
    // Asked for by a chevron, the step gets there briskly and says its
    // note without the usual pause.
    let prompted = false
    // The pointer is on the note's card: it stays up.
    let holding = false
    // The way through the cursor's steps, at the `k`th (from 0; -1 before
    // the first): its chevrons go to the step before and the one after
    // (the last leads round to the first), whether or not a step tells a
    // note (Leo, 2026-12-04: "i still dont see the controls in the caption
    // to chevron left and right through the democursor"; they went from
    // note to note, and showed only on a figure with two notes or more).
    // The pointer on them is the visitor's turn, and makes this figure the
    // one that speaks.
    const navFor = (k: number): NoteNav => {
      const before = k > 0 ? k - 1 : undefined
      const after = (k + 1) % steps.length
      return {
        prev: before === undefined ? null : () => jump(before),
        next: steps.length > 1 ? () => jump(after) : null,
        hold: (on) => {
          holding = on
        },
        at: k + 1,
        of: steps.length,
        enter: () => {
          chosen = root
          onPager = true
          visitor = true
          decide()
        },
        leave: () => {
          onPager = false
          visitor = inStage
          away = true
          decide()
        },
      }
    }
    // The chevrons sit on the line under the figure that names its layout,
    // where it has one, beside the name (Leo, 2026-12-04: "the demo nav
    // should be inline text along side device size"), and under the
    // figure on its own otherwise. They are there for every figure whose
    // cursor has more than one step, from the moment it mounts, and follow the
    // cursor through its steps whether or not this figure is the one
    // speaking (Leo, 2026-12-04: "i'm not seeing numbers and left right
    // glyphs… in the captions of the figures"; they came only with the
    // first note told, on the one figure speaking).
    const page = (k: number) => {
      if (host && steps.length > 1)
        setPager({
          host: host.querySelector<HTMLElement>(":scope > .fig-size") ?? host,
          nav: navFor(k),
        })
    }

    const scale = () =>
      stage.getBoundingClientRect().width / (stage.offsetWidth || 1)

    // The shape a real pointer would have over an element: a hand where its
    // style asks for one or it is a link, the sideways arrows on something
    // dragged that way, an I-beam in a text field, and the arrow otherwise.
    const shapeOver = (el: Element): Shape => {
      const asked = getComputedStyle(el).cursor
      if (asked === "pointer" || el.closest("a[href]")) return "pointer"
      if (asked === "ew-resize" || asked === "col-resize") return "ew-resize"
      if (asked === "text" || el.matches("input, textarea")) return "text"
      return "arrow"
    }
    const wear = (shape: Shape) => tip.setAttribute("data-shape", shape)

    // Marks the element under the cursor, and unmarks the one it left. An
    // element that already shows a state of its own is left as it is. The
    // elements are also told, with the events a pointer would send, so
    // anything that opens on hover opens for the cursor too.
    let under: Element | null = null
    const hover = (el: Element | null) => {
      hovered?.removeAttribute("data-state")
      hovered = el && !el.hasAttribute("data-state") ? el : null
      hovered?.setAttribute("data-state", "hover")
      wear(el ? shapeOver(el) : "arrow")
      if (el === under) return
      const event = (type: string, relatedTarget: Element | null) =>
        new PointerEvent(type, {
          bubbles: true,
          pointerType: "mouse",
          relatedTarget,
        })
      // Leaving one element for another is one "out" naming where it went;
      // arriving from nowhere is an "over".
      if (under?.isConnected) under.dispatchEvent(event("pointerout", el))
      else if (el) el.dispatchEvent(event("pointerover", null))
      under = el
    }

    // Whether the figure is narrowed to a phone: its resizable box, where
    // it has one, at a phone's width. There nothing is hovered (Leo,
    // 2026-12-11: "when demo cursor goes to mobile on previews, there's no
    // need to showcase hovers whatsoever, just clicks/taps and other
    // interactions"): a step that only rests on something is passed over,
    // and what is pressed is not shown under the pointer first.
    const phone = () => {
      const box = (
        stage.closest(".cds-frame") ?? stage
      ).querySelector<HTMLElement>(".cds-resize-box")
      return !!box && box.offsetWidth > 0 && box.offsetWidth <= 520
    }

    // The fields it has typed in, and what each held before.
    const typed = new Map<HTMLInputElement | HTMLTextAreaElement, string>()
    // A field is told its value changed, as typing tells it: `input`, for
    // a figure that listens to the field itself (React's own handler does
    // not hear a value set from script; /work/amo's search does).
    const told = (field: HTMLInputElement | HTMLTextAreaElement) =>
      field.dispatchEvent(new Event("input", { bubbles: true }))
    const restore = () => {
      for (const [field, value] of typed) {
        field.value = value
        told(field)
      }
      typed.clear()
    }

    /** A press: the arrow dips, and a ring spreads from its tip. */
    const press = async () => {
      // The dip is a transform: the `scale` property is the styles', which
      // use it to draw the pictures at their true size in a scaled figure.
      // The ring is the cursor's ::after, drawn from two properties.
      const el = arrow as HTMLElement
      void everyFrame(
        260,
        (t) => {
          const k = ease(t)
          const s =
            k < 0.4 ? 1 - 0.2 * (k / 0.4) : 0.8 + 0.2 * ((k - 0.4) / 0.6)
          el.style.transform = t < 1 ? `scale(${s})` : ""
        },
        () => true
      )
      await everyFrame(
        500,
        (t) => {
          const k = easeOut(t)
          tip.style.setProperty("--demo-ring-opacity", String(0.9 * (1 - k)))
          tip.style.setProperty("--demo-ring-scale", String(0.3 + 1.2 * k))
        },
        () => true
      )
      tip.style.removeProperty("--demo-ring-opacity")
      tip.style.removeProperty("--demo-ring-scale")
      await sleep(20)
    }

    // A step's element is looked for in the figure and, failing that, among
    // what sits on the frame itself (the grips of a resizable figure).
    // The boxes that can cut an element off: what scrolls up and down
    // around it inside the figure (a phone's list), innermost first.
    const scrollers = (el: Element) => {
      const list: Array<HTMLElement> = []
      for (
        let box = el.parentElement;
        box && root.contains(box);
        box = box.parentElement
      ) {
        // (A box held still for click to scroll, `data-nest`, has its
        // overflow hidden at rest, and still scrolls from here.)
        const way = getComputedStyle(box).overflowY
        if (
          (way === "auto" ||
            way === "scroll" ||
            box.hasAttribute("data-nest")) &&
          box.scrollHeight - box.clientHeight > 1
        )
          list.push(box)
      }
      // And a box round the whole figure that asks to follow the cursor
      // (`data-demo-scroll`: the Stage's view, where a bento is stacked on
      // a phone and runs off its foot).
      const outer = root.closest<HTMLElement>("[data-demo-scroll]")
      if (outer && outer.scrollHeight - outer.clientHeight > 1) list.push(outer)
      return list
    }
    // How far a box has to scroll (in its own pixels) for an element to
    // show in it: whole, with a little air, or, where it is taller than the
    // box, its middle in the box's middle. 0 where it shows well enough.
    const offBy = (el: Element, box: HTMLElement) => {
      const part = el.getBoundingClientRect()
      const port = box.getBoundingClientRect()
      const k = port.height / (box.offsetHeight || 1) || 1
      const air = 12 * k
      let by = 0
      if (part.height + 2 * air >= port.height) {
        const showing =
          Math.min(part.bottom, port.bottom) - Math.max(part.top, port.top)
        if (showing < port.height * 0.6)
          by = part.top + part.height / 2 - (port.top + port.height / 2)
      } else if (part.top < port.top + air) by = part.top - port.top - air
      else if (part.bottom > port.bottom - air)
        by = part.bottom - port.bottom + air
      const to = Math.min(
        box.scrollHeight - box.clientHeight,
        Math.max(0, box.scrollTop + by / k)
      )
      return Math.abs(to - box.scrollTop) < 2 ? 0 : to - box.scrollTop
    }
    // A box round the figure that scrolls sideways and asks to follow the
    // cursor (`data-demo-side`: the Stage's part, where a bento is a row
    // wider than the Stage), and how far it has to scroll for an element's
    // tile, or the element, to show whole in it.
    const sideOf = (el: Element) => {
      const box = root.closest<HTMLElement>("[data-demo-side]")
      if (!box || box.scrollWidth - box.clientWidth <= 1) return null
      const tile = el.closest("[data-figure]")
      const part = (
        tile && tile !== root && root.contains(tile) ? tile : el
      ).getBoundingClientRect()
      const port = box.getBoundingClientRect()
      const air = 20
      let by = 0
      if (part.width + 2 * air >= port.width)
        by = part.left + part.width / 2 - (port.left + port.width / 2)
      else if (part.left < port.left + air) by = part.left - port.left - air
      else if (part.right > port.right - air) by = part.right - port.right + air
      const to = Math.min(
        box.scrollWidth - box.clientWidth,
        Math.max(0, box.scrollLeft + by)
      )
      return Math.abs(to - box.scrollLeft) < 2
        ? null
        : { box, by: to - box.scrollLeft }
    }
    const cutOff = (el: Element) =>
      sideOf(el) !== null || scrollers(el).some((box) => offBy(el, box) !== 0)
    /**
     * Scrolls an element back into view where a box that scrolls inside the
     * figure has cut it off, as a wheel would (Leo, 2026-11-23: a note was
     * drawn on a card that had gone up under a phone's header; "demo cursors
     * should scroll thing back into view for annotation").
     */
    const bring = async (el: Element, live: () => boolean) => {
      const side = sideOf(el)
      if (side) {
        const from = side.box.scrollLeft
        hover(null)
        await everyFrame(
          Math.min(1200, Math.max(400, Math.abs(side.by) * 1.5)),
          (t) => {
            const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
            side.box.scrollLeft = from + side.by * eased
          },
          live
        )
        if (!live()) return
        await sleep(250)
        if (!live()) return
      }
      for (const box of scrollers(el)) {
        const by = offBy(el, box)
        if (!by) continue
        const from = box.scrollTop
        hover(null)
        await everyFrame(
          Math.min(1200, Math.max(400, Math.abs(by) * 1.5)),
          (t) => {
            const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
            box.scrollTop = from + by * eased
          },
          live
        )
        if (!live()) return
        await sleep(250)
        if (!live()) return
      }
    }

    const find = (step: DemoStep) => {
      // A step with a note may take an element out of sight, if scrolling
      // can bring it back: used only when none of the matches is in sight.
      let hidden: HTMLElement | null = null
      let skip = step.nth ?? 0
      let found: ArrayLike<HTMLElement> & Iterable<HTMLElement> =
        root.querySelectorAll<HTMLElement>(step.on)
      // What the frame holds outside the figure's box: the grips, in its
      // chrome layer (frame.ts), where they wear the figure's theme.
      if (found.length === 0 && stage !== root)
        found = [
          ...stage.querySelectorAll<HTMLElement>(`:scope > ${step.on}`),
          ...stage.querySelectorAll<HTMLElement>(
            `:scope > .cds-frame-chrome ${step.on}`
          ),
        ]
      // What the figure shows: an element whose middle is outside it has
      // been scrolled out of sight (a page scrolling inside the figure), and
      // the cursor does not follow it out. The grips sit on the edge itself.
      const sight = stage.getBoundingClientRect()
      const slack = 16
      for (const el of found) {
        if (step.text && !el.textContent.trim().startsWith(step.text)) continue
        // (A type of the figure kept only for its height: `data-sizer`.)
        if (el.closest("[data-sizer]")) continue
        const box = el.getBoundingClientRect()
        if (box.width === 0 || box.height === 0) continue
        // A control with nowhere to go (a carousel's arrow at its end).
        if (el.getAttribute("aria-disabled") === "true") continue
        const x = box.left + box.width / 2
        const y = box.top + box.height / 2
        if (
          x < sight.left - slack ||
          x > sight.right + slack ||
          y < sight.top - slack ||
          y > sight.bottom + slack
        ) {
          if ((step.note || step.spot) && !hidden && scrollers(el).length)
            hidden = el
          continue
        }
        if (skip-- === 0) return el
      }
      return hidden
    }

    /**
     * Puts the cursor at a point to stay, on a whole pixel of the screen,
     * ending any trip under way. (On its way it is between pixels, which is
     * no matter while it moves; at rest the SVG pictures are drawn crisp.)
     */
    const rest = (x: number, y: number, opacity = 1) => {
      trip++
      const ground = stage.getBoundingClientRect()
      const kx = ground.width / (stage.offsetWidth || 1) || 1
      const ky = ground.height / (stage.offsetHeight || 1) || 1
      const fine = window.devicePixelRatio || 1
      const px = Math.round(x * kx * fine) / (kx * fine)
      const py = Math.round(y * ky * fine) / (ky * fine)
      tip.style.transform = `translate(${px}px, ${py}px)`
      tip.style.opacity = String(opacity)
    }

    /**
     * Travels to a point along a slight curve, leaning into the turn. Its
     * first trip, the one that brings it into the figure, is a brisk one.
     */
    const travel = async (x: number, y: number, opacity = 1, brisk = false) => {
      const from = at
      const dx = x - from.x
      const dy = y - from.y
      const length = Math.hypot(dx, dy)
      // The curve's high point sits off the straight line, to one side.
      const bend = (Math.random() - 0.5) * 0.35 * length
      const mx = from.x + dx / 2 - (dy / (length || 1)) * bend
      const my = from.y + dy / 2 + (dx / (length || 1)) * bend
      const wasShown = shown
      // On its way it is over nothing in particular: an arrow again.
      wear("arrow")
      const mine = ++trip
      at = { x, y }
      shown = opacity > 0
      await everyFrame(
        brisk
          ? Math.min(420, Math.max(220, length * 1.2))
          : Math.min(900, Math.max(320, length * 2.2)),
        (time) => {
          const t = ease(time)
          const px = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * mx + t ** 2 * x
          const py = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * my + t ** 2 * y
          const lean = Math.sin(t * Math.PI) * Math.sign(dx || 1) * 8
          tip.style.transform = `translate(${px}px, ${py}px) rotate(${lean}deg)`
          tip.style.opacity = String(wasShown ? opacity : t * opacity)
        },
        () => trip === mine
      )
      // Arrived, and nothing newer has taken over: it rests.
      if (trip === mine) rest(x, y, opacity)
    }

    /**
     * A point on an element, in the figure's pixels: the spot asked for, or
     * else one a little off its middle.
     */
    const pointOn = (el: Element, spot?: [number, number]) => {
      const ground = stage.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      const k = scale()
      const fx = spot ? spot[0] : 0.4 + Math.random() * 0.25
      const fy = spot ? spot[1] : 0.5 + Math.random() * 0.2
      return {
        x: (box.left - ground.left + box.width * fx) / k,
        y: (box.top - ground.top + box.height * fy) / k,
      }
    }

    /**
     * A step done at once, for what it leaves the figure in: no travel, no
     * rest, no note. What it presses is pressed, what it drags is where
     * the drag ends, what it types is typed.
     */
    const hurry = async (step: DemoStep, el: Element) => {
      hover(step.idle ? null : el)
      if (step.drag !== undefined) {
        el.dispatchEvent(
          new CustomEvent("demo-drag", { detail: step.drag, bubbles: true })
        )
        // (A figure that reorders on a drag settles a moment after it.)
        await sleep(240)
      }
      if (step.scroll !== undefined)
        el.scrollTop = (step.scroll / 100) * (el.scrollHeight - el.clientHeight)
      if (step.type !== undefined) {
        const field = el.matches("input, textarea")
          ? el
          : el.querySelector("input, textarea")
        if (
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement
        ) {
          if (!typed.has(field)) typed.set(field, field.value)
          field.value = step.type
          told(field)
        }
      }
      if (step.click && el.isConnected) {
        if (step.at) {
          const point = pointOn(el, step.at)
          const ground = stage.getBoundingClientRect()
          const k = scale()
          el.dispatchEvent(
            new MouseEvent("click", {
              bubbles: true,
              cancelable: true,
              composed: true,
              view: window,
              detail: 1,
              clientX: ground.left + point.x * k,
              clientY: ground.top + point.y * k,
            })
          )
        } else (el as HTMLElement).click()
      }
      // (What the step did is drawn before the next looks for its part.)
      await sleep(30)
    }

    /**
     * Goes to another note: forward, by hurrying through the steps between;
     * back, by starting the steps over and hurrying to it, which leaves
     * the figure as that note found it (a figure's steps begin by putting
     * back whatever was left open).
     */
    const jump = (to: number) => {
      // (Asked for from the chevrons under the figure, with the cursor
      // sent away by the pointer on them: it comes back for this note,
      // from the step it was sent away at, which it has still to do.)
      window.clearTimeout(comeback)
      chosen = root
      visitor = inStage
      holding = false
      hush()
      if (to > resume) {
        if (playing) resume += 1
      } else {
        restore()
        resume = 0
      }
      until = to
      prompted = true
      void play(true)
    }

    const leave = () => {
      run++
      playing = false
      setSpotted(false)
      until = -1
      holding = false
      tellers.delete(root)
      hover(null)
      restore()
      hush()
      if (!shown) return
      // Off, up and away.
      void travel(at.x + 36, at.y - 28, 0)
    }

    const play = async (keep = false) => {
      playing = true
      if (notes && steps.some((step) => step.note)) tellers.add(root)
      if (!keep) page(resume - 1)
      const mine = ++run
      const live = () => mine === run
      // Comes in from somewhere in the left half of the figure, within the
      // part of the figure that is in the window.
      const bounds = stage.getBoundingClientRect()
      const zoom = scale()
      const top = Math.max(0, -bounds.top) / zoom
      const bottom =
        Math.min(bounds.height, window.innerHeight - bounds.top) / zoom
      // (Going to another note, it carries on from where it is.)
      if (!keep) {
        at = {
          x: Math.random() * stage.offsetWidth * 0.5,
          y: top + Math.random() * Math.max(0, bottom - top),
        }
        shown = false
      }
      while (live()) {
        const tell = rounds.current.tell
        if (resume === 0 && tell) {
          tell(rounds.current.n++)
          // (What it changed is drawn before the first step looks for it.)
          await sleep(60)
          if (!live()) return
        }
        // (What holds the figure may add steps of its own to a round.)
        const list = sink?.weave ? sink.weave(steps) : steps
        for (let i = resume; i < list.length; i++) {
          // Sent away during this step, it comes back to it.
          resume = i
          page(i)
          sink?.step?.(i, list.length)
          const step = list[i]
          if (sink?.stop) {
            let name: string | undefined
            for (let k = i; k >= 0 && !name; k--) name = list[k].stop
            if (name) sink.stop(name)
          }
          if (step.out) {
            // (Not on the way to another stop.)
            if (!sink?.reach || i < until) continue
            // It leaves the figure from where it is, and comes back in
            // afresh once that is done.
            const box = tip.getBoundingClientRect()
            tip.style.opacity = "0"
            await sink.reach(step.out, { x: box.left, y: box.top })
            if (!live()) return
            shown = false
            continue
          }
          const spot =
            step.spot ?? (spotlight && i < spotUntil ? spotlight : undefined)
          if (spot) setLit(spot)
          setSpotted(!!spot)
          const el = find(step)
          if (!el) continue
          const open = el.getAttribute("aria-expanded") === "true"
          if (step.click === "open" && open) continue
          if (step.click === "close" && !open) continue
          // Nothing to do: the control is where the drag would leave it,
          // or the box has nothing to scroll, or is there already.
          if (
            step.drag !== undefined &&
            Math.abs(
              (Number(el.getAttribute("aria-valuenow")) || 0) - step.drag
            ) < 1
          )
            continue
          if (step.scroll !== undefined) {
            const most = el.scrollHeight - el.clientHeight
            if (
              most <= 1 ||
              Math.abs(el.scrollTop - (step.scroll / 100) * most) < 2
            )
              continue
          }
          const narrow = phone()
          if (
            narrow &&
            !step.click &&
            step.drag === undefined &&
            step.type === undefined &&
            step.scroll === undefined &&
            !step.idle &&
            !step.note
          )
            continue
          // On the way to another note: done at once, and on.
          if (i < until) {
            await hurry(step, el)
            if (!live()) return
            continue
          }
          until = -1
          const prompt = prompted
          prompted = false
          // Cut off by a list that scrolls inside the figure, it is
          // scrolled back into view before the cursor goes to it.
          if (cutOff(el)) {
            await bring(el, live)
            if (!live()) return
          }
          // Something to be gripped is taken by its exact middle.
          const point = pointOn(
            el,
            step.at ?? (step.drag !== undefined ? [0.5, 0.5] : undefined)
          )
          // Going to rest on nothing, it lets go of what it was on as it
          // leaves, not when it arrives.
          if (step.idle) hover(null)
          await travel(point.x, point.y, 1, !shown || prompt)
          if (!live()) return
          // (A grip is the window's, not the page's: it is still held.)
          hover(
            step.idle || (narrow && !el.closest(".cds-resize-grip")) ? null : el
          )
          await sleep(prompt ? 120 : (step.rest ?? 420))
          if (!live()) return
          if (step.drag !== undefined && el.isConnected) {
            // Press, pull the control to its new value, let go. The cursor
            // keeps its place on the control as the control moves.
            const from = Number(el.getAttribute("aria-valuenow")) || 0
            const to = step.drag
            const box = el.getBoundingClientRect()
            const ground = stage.getBoundingClientRect()
            const k = scale()
            const fx = (at.x * k - (box.left - ground.left)) / (box.width || 1)
            const fy = (at.y * k - (box.top - ground.top)) / (box.height || 1)
            el.setAttribute("data-dragging", "")
            const duration = Math.min(
              1600,
              Math.max(600, Math.abs(to - from) * 4)
            )
            await new Promise<void>((done) => {
              const t0 = performance.now()
              const tick = (time: number) => {
                if (!live()) return done()
                const t = Math.min(1, (time - t0) / duration)
                const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
                el.dispatchEvent(
                  new CustomEvent("demo-drag", {
                    detail: from + (to - from) * eased,
                    bubbles: true,
                  })
                )
                const b = el.getBoundingClientRect()
                const f = stage.getBoundingClientRect()
                const kk = scale()
                at = {
                  x: (b.left - f.left + b.width * fx) / kk,
                  y: (b.top - f.top + b.height * fy) / kk,
                }
                rest(at.x, at.y)
                if (t < 1) requestAnimationFrame(tick)
                else done()
              }
              requestAnimationFrame(tick)
            })
            el.removeAttribute("data-dragging")
            if (!live()) return
            await sleep(700)
            if (!live()) return
          }
          if (step.scroll !== undefined && el.isConnected) {
            // A wheel's scroll: the cursor stays where it is, and what is
            // under it moves.
            const from = el.scrollTop
            const to = (step.scroll / 100) * (el.scrollHeight - el.clientHeight)
            const duration = Math.min(
              1600,
              Math.max(600, Math.abs(to - from) * 1.5)
            )
            hover(null)
            await new Promise<void>((done) => {
              const t0 = performance.now()
              const tick = (time: number) => {
                if (!live()) return done()
                const t = Math.min(1, (time - t0) / duration)
                const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
                el.scrollTop = from + (to - from) * eased
                if (t < 1) requestAnimationFrame(tick)
                else done()
              }
              requestAnimationFrame(tick)
            })
            if (!live()) return
            await sleep(500)
            if (!live()) return
          }
          if (step.type !== undefined && el.isConnected) {
            const field = el.matches("input, textarea")
              ? el
              : el.querySelector("input, textarea")
            if (
              field instanceof HTMLInputElement ||
              field instanceof HTMLTextAreaElement
            ) {
              // A click into the field, which then looks focused, and the
              // text a letter at a time, at an uneven pace.
              // In the field the pointer is an I-beam.
              wear("text")
              await press()
              if (!live()) return
              if (!typed.has(field)) typed.set(field, field.value)
              if (hovered === el) el.setAttribute("data-state", "focus")
              field.value = ""
              told(field)
              for (const letter of step.type) {
                field.value += letter
                told(field)
                await sleep(30 + Math.random() * 60)
                if (!live()) return
              }
              await sleep(600)
              if (!live()) return
            }
          }
          if (step.click && el.isConnected) {
            const pressed = press()
            if (step.at) {
              // A click at the cursor's spot, where the step names one: a
              // plain click() reports none (0, 0).
              const ground = stage.getBoundingClientRect()
              const k = scale()
              el.dispatchEvent(
                new MouseEvent("click", {
                  bubbles: true,
                  cancelable: true,
                  composed: true,
                  view: window,
                  detail: 1,
                  clientX: ground.left + at.x * k,
                  clientY: ground.top + at.y * k,
                })
              )
            } else el.click()
            await pressed
            if (!live()) return
          }
          if (notes && step.note && leads(root)) {
            // What the step did is drawn; now what it shows is said, and
            // the cursor waits while it is read.
            await sleep(120)
            if (!live()) return
            // The part the note is of has to be showing too.
            const part = partOf(step.note, el)
            if (cutOff(part)) {
              await bring(part, live)
              if (!live()) return
            }
            say([{ note: step.note, el: part }], false, navFor(i))
            // The rest of the preview is dimmed while it is read, so the
            // part the note is about stands out (Leo, 2026-12-04: "for
            // annotations where applicable, can we dim, dark, shade
            // everything else in the preview"). Not where the part is the
            // whole preview: there is nothing else to dim.
            const whole = part === root || part.contains(root.firstElementChild)
            if (!whole) {
              setLit(part)
              setSpotted(true)
            }
            await sleep(readTime(step.note))
            // Under the pointer it stays for as long as the pointer does,
            // on its card or on the chevrons under the figure.
            while ((holding || onPager) && live()) await sleep(120)
            if (!live()) return
            hush()
            if (!whole) {
              if (spot) setLit(spot)
              setSpotted(!!spot)
            }
          }
        }
        resume = 0
        until = -1
        sink?.step?.(list.length, list.length)
        await sleep(900)
        if (!live()) return
        restore()
      }
    }

    const decide = () => {
      window.clearTimeout(comeback)
      if (visitor || !inView) return leave()
      if (playing) return
      // In at once when the figure comes into view; a moment later when it
      // is the visitor who has just gone.
      comeback = window.setTimeout(() => void play(), away ? 700 : 150)
      away = false
    }

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      inStage = true
      visitor = true
      decide()
    }
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      inStage = false
      // (Gone to the chevrons under the figure, it is still their turn:
      // the two arrive in either order.)
      visitor = onPager
      away = true
      decide()
    }
    // A finger does not hover, so on a touch screen the visitor's turn is a
    // tap in the figure (not a touch that scrolls the page): the cursor
    // leaves, and comes back a few seconds after their last tap. Its own
    // clicks are not the visitor's.
    let lastDown = "mouse"
    let turn = 0
    const onDown = (e: PointerEvent) => {
      lastDown = e.pointerType
    }
    const onTap = (e: MouseEvent) => {
      if (!e.isTrusted || lastDown === "mouse") return
      visitor = true
      decide()
      window.clearTimeout(turn)
      turn = window.setTimeout(() => {
        visitor = false
        away = true
        decide()
      }, 4000)
    }
    const onFocusIn = () => {
      visitor = true
      decide()
    }
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && stage.contains(e.relatedTarget))
        return
      visitor = false
      away = true
      decide()
    }
    // On screen means most of the figure's height is showing, or, for a
    // figure taller than the window, that it fills half the window. Its
    // width is left out of it: a figure wider than its box (a grid scrolled
    // sideways on a phone) is cut off at the side however it is scrolled.
    const watcher = new IntersectionObserver(
      (entries) => {
        // Several updates can arrive together; the last is how things stand.
        const entry = entries[entries.length - 1]
        const showing = entry.intersectionRect.height
        inView =
          entry.isIntersecting &&
          (showing >= entry.boundingClientRect.height * 0.6 ||
            showing >= window.innerHeight * 0.5)
        decide()
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
    )
    // The way through its steps is under the figure from the start, not
    // from its first round: the line it is on is centered as a whole, so
    // the layout's name would move over as this arrived.
    page(-1)
    // What holds the figure may send the cursor to one of its stops.
    const unjump = sink?.jumps?.((name) => {
      const list = sink.weave ? sink.weave(steps) : steps
      const to = list.findIndex((step) => step.stop === name)
      if (to >= 0) jump(to)
    })
    watcher.observe(root)
    stage.addEventListener("pointerenter", onEnter)
    stage.addEventListener("pointerleave", onLeave)
    stage.addEventListener("focusin", onFocusIn)
    stage.addEventListener("focusout", onFocusOut)
    stage.addEventListener("pointerdown", onDown, { passive: true })
    stage.addEventListener("click", onTap)
    return () => {
      run++
      unjump?.()
      window.clearTimeout(comeback)
      window.clearTimeout(turn)
      window.clearTimeout(fading)
      setNoted(null)
      setPager(null)
      tellers.delete(root)
      if (chosen === root) chosen = null
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("click", onTap)
      watcher.disconnect()
      stage.removeEventListener("pointerenter", onEnter)
      stage.removeEventListener("pointerleave", onLeave)
      stage.removeEventListener("focusin", onFocusIn)
      stage.removeEventListener("focusout", onFocusOut)
      hover(null)
      restore()
      trip++
      tip.style.transform = ""
      tip.style.opacity = ""
    }
  }, [steps, frame, guided, notes, spotlight, spotUntil, sink])

  const tip = (
    <span ref={cursor} aria-hidden className="cds-demo-cursor">
      {/* Its shapes, one showing at a time, each placed so its hot spot
          (the arrow's tip, the fingertip) is the cursor's point. */}
      <span>
        {SHAPES.map((shape) => (
          <img
            key={shape}
            data-shape={shape}
            src={`/cursors/${shape}.svg`}
            alt=""
            draggable={false}
          />
        ))}
      </span>
    </span>
  )
  return (
    <div
      ref={own}
      className={cn("relative", className)}
      // (Its steps will be written on the line under the figure: the line
      // is kept for them from the server's HTML, `.fig-size`.)
      data-paged={steps.length > 1 ? "" : undefined}
      // (While developing: the parts this figure's notes name, so a
      // selector that finds nothing can be caught by a script.)
      data-demo-notes={
        import.meta.env.DEV
          ? steps
              .flatMap((step) => (step.note?.on ? [step.note.on] : []))
              .join("\n") || undefined
          : undefined
      }
    >
      {children}
      {lit && veiled && !sink?.quiet && (
        <Spotlight root={veiled} spot={lit} on={spotted} />
      )}
      {frame ? createPortal(tip, frame) : tip}
      {noted &&
        (!sink || sink.cards) &&
        createPortal(
          <FigureNotes noted={noted} inside={Boolean(sink?.cards)} />,
          noted.host
        )}
      {/* (Not for a figure with one note: there is nowhere to go. Leo,
          2026-12-04.) */}
      {pager &&
        pager.nav.of !== 1 &&
        createPortal(<NotePager nav={pager.nav} />, pager.host)}
      {listed && createPortal(<FigureNoteList listed={listed} />, listed.host)}
    </div>
  )
}
