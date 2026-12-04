import { useEffect, useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import {
  TbInfoCircle,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
} from "react-icons/tb"
import { MARKS } from "@/components/work/marks/data"
import type { Mark } from "@/components/work/marks/data"
import { GLYPHS } from "@/components/work/marks/glyphs"
import { notify } from "@/components/ui/toast"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// /work/marks' grid (styles in src/marks.css): every mark of the family as
// a tile (Leo, 2026-12-03: "it would be good to show them in a large grid.
// maybe some can have a play button that shows their evolutions, all my
// iterations and changes", then "they should all be vector svgs in the
// project, and subtheme able, and alongside their product names"). A mark
// is its SVG, drawn in the tile's ink on the tile's paper, which the theme
// dots at the top right of the grid set. A mark with iterations in the
// file plays them under the pointer (Leo, 2026-12-03: "autoplay iterations
// on hover, clicking pauses it"): its frames are stepped through in the
// tile, oldest to newest, the finished mark comes back, and they go round
// again for as long as the pointer stays. A press on the tile holds the
// frame showing, and another carries on. Its button, in the tile's corner,
// says which it would do, and is how a touch or the keyboard plays them
// (once through, on a touch: there is no pointer leaving to stop them). The
// frames are vectors too (Leo, 2026-12-03: "playing through the
// iteractions, they should be vector too"), in the tile's ink and paper
// like the mark: a mark's are one JSON file of SVG markup
// (public/work/marks/frames/<id>.json), fetched when it is first played.
// The nested rings he drew under some frames as a guide are not in them
// (Leo, 2026-12-03: "you can get rid of the nested circle rings"): the
// script that cuts the frames leaves them out.
//
// The products' names are hidden (Leo, later that day: "hide the names and
// say why they are hidden"): they are Facebook's internal tools. The names
// are not in the page's source
// either (data.ts): a mark is known by its number. The line over the grid
// that said so is gone with the grid's headline (see `MarkGrid`), and the
// switch's info mark says it now. The grid shows the
// marks alone, with nothing where a name would be (Leo, 2026-12-03: "no
// need for skeleton names on grid view"; a bar under each tile until then).
//
// A switch beside the theme dots shows each mark as the file's lockups set
// it (Leo, 2026-12-03: "add a switch by the subthemes to enable skeleton
// text of the product name to the right of the mark, like in the file,
// some are 2 lines"): the tile becomes the lockup's own frame, 200 wide in
// the file, with everything in it at the file's sizes: the mark 24, the
// name beside it in type half that, and over some a small line in smaller
// type. The name set there is a made-up one that stands in for the
// product's own, of the same kind and about as long (Leo, later: "can we
// show fake names that are similar"; before that the name was bars, one
// to a word, and for a few minutes he asked for the real names, then took
// it back). The switch is labelled "Show names" (Leo, 2026-12-03: "call it
// show names, not fake names on the toggle label"; "Fake names" for a few
// hours before), with an info mark after it whose tooltip says the names are
// stand-ins, and why (Leo, 2026-12-03: "call it fake names with a little info
// with tooltip"). The lockups are two across at every width (Leo, later:
// "try 2 col when fake names enabled").

/** The tiles' themes: an ink on a paper, and the tone a lockup's name is
    set in. The first is the family's own: Core/Blue/60, the blue Leo named
    for all of them, on white. */
export const THEMES = [
  {
    id: "white",
    name: "Blue on White",
    ink: "#1877f2",
    paper: "#ffffff",
    // (A step darker than the file's gray, #444950: Leo, 2026-12-03, "and
    // slightly darker", of the names.)
    text: "#2d3035",
  },
  {
    id: "blue",
    name: "White on Blue",
    ink: "#ffffff",
    paper: "#1877f2",
    text: "#ffffff",
  },
  {
    id: "gray",
    name: "Black on Gray",
    ink: "#1c1e21",
    paper: "#f0f2f5",
    text: "#1c1e21",
  },
  {
    id: "dark",
    name: "White on Black",
    ink: "#ffffff",
    paper: "#1c1e21",
    text: "#ffffff",
  },
] as const

export type MarkTheme = (typeof THEMES)[number]["id"]

// A mark's iterations: SVG markup for a 32 by 32 box each, oldest first.
// Fetched once, when the mark is first played (or its button pointed at).
const fetched = new Map<string, Promise<Array<string>>>()

function framesOf(id: string) {
  let got = fetched.get(id)
  if (!got) {
    got = fetch(`/work/marks/frames/${id}.json`)
      .then((r): Promise<Array<string>> | Array<string> =>
        r.ok ? r.json<Array<string>>() : []
      )
      .catch((): Array<string> => [])
      .then((frames) => {
        // (A fetch that failed is tried again at the next press.)
        if (frames.length === 0) fetched.delete(id)
        return frames
      })
    fetched.set(id, got)
  }
  return got
}

const two = (n: number) => String(n).padStart(2, "0")

// How long the pointer rests on a tile before its iterations start, so a
// pointer crossing the grid does not set every tile it passes flickering;
// and how long the finished mark is shown before they go round again.
const INTENT = 140
const REST = 900

function Tile({ mark, n }: { mark: Mark; n: number }) {
  const count = mark.frames ?? 0
  const playable = count > 2
  const [frames, setFrames] = useState<Array<string> | null>(null)
  // The frame showing while its iterations play; none at rest.
  const [at, setAt] = useState<number | null>(null)
  // Held on the frame showing (only ever with a frame showing).
  const [paused, setPaused] = useState(false)
  // A mouse is on the tile: its iterations play, and go round.
  const [over, setOver] = useState(false)
  const run = useRef(0)
  const intent = useRef(0)
  const total = frames?.length ?? count
  useEffect(() => {
    if (paused) return
    if (at === null) {
      // Between two rounds, under the pointer: the finished mark rests,
      // then the iterations start over.
      if (!over || !frames) return
      const again = window.setTimeout(() => setAt(0), REST)
      return () => window.clearTimeout(again)
    }
    // The whole run takes about four seconds, however many frames it has:
    // a few are lingered on, many go by quickly. The last one is held.
    const step = Math.min(280, Math.max(60, 4200 / total))
    const last = at >= total - 1
    const timer = window.setTimeout(
      () => setAt(last ? null : at + 1),
      last ? 520 : step
    )
    return () => window.clearTimeout(timer)
  }, [at, paused, over, frames, total])
  useEffect(() => () => window.clearTimeout(intent.current), [])

  const start = async () => {
    const mine = ++run.current
    const got = await framesOf(mark.id)
    if (mine !== run.current || got.length === 0) return
    setFrames(got)
    // (A tile left paused stays on its frame when the pointer comes back.)
    setAt((now) => now ?? 0)
  }

  // The pointer on the tile plays its iterations (Leo, 2026-12-03:
  // "autoplay iterations on hover, clicking pauses it"): a mouse only,
  // since a touch has no hover, and not under reduced motion, where they
  // play when pressed.
  const enter = (event: React.PointerEvent) => {
    if (!playable || event.pointerType === "touch") return
    void framesOf(mark.id)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setOver(true)
    window.clearTimeout(intent.current)
    intent.current = window.setTimeout(() => void start(), INTENT)
  }
  const leave = () => {
    window.clearTimeout(intent.current)
    if (!over) return
    run.current++
    setOver(false)
    // (A paused tile keeps its frame: the pause was asked for.)
    if (!paused) setAt(null)
  }
  // A press anywhere on the tile: pause on the frame showing, or carry on
  // from it; at rest (a touch, the keyboard, reduced motion), play.
  const press = () => {
    if (!playable) return
    if (at === null) return void start()
    setPaused(!paused)
  }
  // (Back at rest, nothing is paused.)
  if (at === null && paused) setPaused(false)
  const playing = at !== null && !paused

  const frame = at === null ? undefined : frames?.[at]
  return (
    <li className="mk-item">
      <div
        className="mk-tile"
        data-playing={frame ? "" : undefined}
        data-playable={playable ? "" : undefined}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onClick={press}
      >
        <div className="mk-lock">
          <div className="mk-art">
            <Guides />
            <svg
              className="mk-mark"
              viewBox="0 0 24 24"
              // (As the file's own SVGs have it: a path with only a stroke
              // is not filled.)
              fill="none"
              role="img"
              aria-label={`Logo ${n} of ${MARKS.length}${mark.alt ? ", an alternative" : ""}`}
              // (Its own SVG, from the file: glyphs.ts.)
              dangerouslySetInnerHTML={{ __html: GLYPHS[mark.id] }}
            />
            {frame && (
              <svg
                aria-hidden
                className="mk-frame"
                viewBox="0 0 32 32"
                fill="none"
                dangerouslySetInnerHTML={{ __html: frame }}
              />
            )}
          </div>
          {/* (The lockup's name: a made-up one, see above. Only with the
              switch on.) */}
          <span className="mk-words">
            {mark.over && <span className="mk-over">{mark.over}</span>}
            <span
              className="mk-line"
              style={mark.wrap ? { maxWidth: `${mark.wrap}em` } : undefined}
            >
              {mark.name}
            </span>
          </span>
        </div>
        {mark.alt && (
          <span aria-hidden className="mk-alt">
            Alt
          </span>
        )}
        {at !== null && (
          <span aria-hidden className="mk-count">
            {two(at + 1)} / {two(total)}
          </span>
        )}
        {/* (The button is the keyboard's and a screen reader's way to the
            same press: its click is the tile's.) */}
        {playable && (
          <button
            type="button"
            className="mk-play"
            aria-label={
              playing
                ? `Pause logo ${n}’s iterations`
                : `Play logo ${n}’s ${count} iterations`
            }
          >
            {playing ? <TbPlayerPauseFilled /> : <TbPlayerPlayFilled />}
          </button>
        )}
      </div>
    </li>
  )
}

/** The info mark after the switch's label: why the names are fake. A
    tooltip under the pointer or keyboard focus, and one a tap opens too,
    since a touch has no hover: it then stays until something else is
    pressed. */
function WhyFake() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  // (A tooltip opened from outside, by the tap, has to be told its trigger.)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      if (!trigger.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])
  return (
    <Tooltip open={open} onOpenChange={setOpen} triggerId={id}>
      <TooltipTrigger
        id={id}
        closeOnClick={false}
        render={
          <button
            ref={trigger}
            type="button"
            aria-label="Why the names are fake"
            onClick={() => setOpen(true)}
            className="relative grid h-4 w-4 place-items-center text-muted-foreground before:absolute before:-inset-2 before:content-[''] hover:text-foreground"
          >
            <TbInfoCircle aria-hidden className="h-4 w-4" />
          </button>
        }
      />
      <TooltipContent side="bottom" className="max-w-60 text-pretty">
        Made-up names that stand in for the real ones. These are Facebook’s
        internal tools, and their names aren’t mine to share.
      </TooltipContent>
    </Tooltip>
  )
}

/** One of the switches over the grid: its label, anything after the label
    (the names' info mark), then the switch itself, which the label also
    presses. */
function Switch({
  label,
  on,
  onPress,
  children,
}: {
  label: string
  on: boolean
  onPress: () => void
  children?: React.ReactNode
}) {
  const id = useId()
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs",
        on ? "text-foreground" : "text-muted-foreground"
      )}
    >
      <label htmlFor={id} className="cursor-pointer">
        {label}
      </label>
      {children}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        onClick={onPress}
        className={cn(
          "relative h-4 w-7 rounded-full transition-colors duration-150 [corner-shape:round] before:absolute before:-inset-2 before:content-['']",
          on ? "bg-tint" : "bg-border"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-background transition-[translate] duration-150 ease-out [corner-shape:round]",
            on && "translate-x-3"
          )}
        />
      </button>
    </div>
  )
}

/** The guides Leo drew his marks on, from the file (Leo, 2026-12-04: "i'd
    like a grid view that shows the icons grid lines or the guidelines i
    personally used"): six circles on one center, 24, 20, 16, 12, 8, and 4
    across, each a faint fill, so they deepen toward the middle, under the
    mark in its 32-unit frame, as the file has them under 669 of its frames
    (a group it calls its grid); and the cross and diagonals, 20 long, that
    a few of its frames have over the circles. In the tile's ink, under the
    mark, so the mark's paper covers them as the file's white did. Shown
    with the Show guides switch over the grid (`data-guides`). */
function Guides() {
  return (
    <svg aria-hidden className="mk-guides" viewBox="0 0 32 32">
      {[12, 10, 8, 6, 4, 2].map((r) => (
        <circle key={r} cx="16" cy="16" r={r} />
      ))}
      <path
        d="M16 6V26M6 16H26M8.93 8.93L23.07 23.07M23.07 8.93L8.93 23.07"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The family, with its theme dots. */
export function MarkGrid() {
  const [theme, setTheme] = useState<MarkTheme>("white")
  // The lockups: each mark with a made-up name beside it.
  const [names, setNames] = useState(false)
  // Leo's own guides under every mark (see `Guides`).
  const [guides, setGuides] = useState(false)
  const picked = THEMES.find((t) => t.id === theme) ?? THEMES[0]
  // Whether the bar is held at the top of the window: a marker just above
  // it has gone past the window's top (as the other projects' layouts tell).
  const marker = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const [stuck, setStuck] = useState(false)
  // The switch lays the grid out again, five tiles to a row or two: pressed
  // from the bar part way down the grid, the first logo in sight under the
  // bar is put back where it was in the window, so the visitor is still
  // looking at the logos they were.
  const showNames = () => {
    const under = bar.current?.getBoundingClientRect().bottom ?? 0
    const first = stuck
      ? Array.from(grid.current?.children ?? []).find(
          (tile) => tile.getBoundingClientRect().bottom > under + 1
        )
      : undefined
    const before = first?.getBoundingClientRect().top
    flushSync(() => setNames(!names))
    if (first && before !== undefined)
      window.scrollBy({
        top: first.getBoundingClientRect().top - before,
        behavior: "instant",
      })
    notify(names ? "Names hidden" : "Names shown")
  }
  const showGuides = () => {
    setGuides(!guides)
    notify(guides ? "Guides hidden" : "Guides shown")
  }
  useEffect(() => {
    const el = marker.current
    if (!el) return
    let frame = 0
    const measure = () => {
      frame = 0
      setStuck(el.getBoundingClientRect().top < 0.5)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [])
  return (
    <section className="pb-12" aria-label="The family of logos">
      {/* Over the grid: the Show names switch at the left and the theme
          dots at the right (Leo, 2026-12-03: "put fake names toggle on the
          left"; the dots are where the other projects have theirs in their
          bars: "sub theme switcher here shoul dbe like our others (to the
          top right, to the right of the family)"). Nothing else is over
          the grid: it had a name, "The Family", and a paragraph under it
          until he had both taken out ("remove this headline and p block"),
          so the info mark's tooltip is where the page says the names are
          hidden. */}
      {/* The row is a bar held at the top of the window while the grid
          scrolls under it, as the other projects' bars are (Leo,
          2026-12-03: "keep show names and subtheme picker sticky like
          other projects"): as wide as the window, the sections' 48px above
          and below, and a line under it while it is stuck. It is held only
          as far as the grid goes, since it is the grid's. */}
      <div ref={marker} />
      <div
        ref={bar}
        data-stuck={stuck || undefined}
        className="sticky top-0 z-20 bleed border-b border-transparent bg-background py-12 data-[stuck]:border-border"
      >
        <div className="flex items-center justify-between gap-6">
          {/* The switches: Show names, with its info mark, then Show
              guides. */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <Switch label="Show names" on={names} onPress={showNames}>
              <WhyFake />
            </Switch>
            <Switch label="Show guides" on={guides} onPress={showGuides} />
          </div>
          <div
            className="flex shrink-0 items-center gap-2.5"
            role="group"
            aria-label="Theme"
          >
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-label={t.name}
                aria-pressed={theme === t.id}
                title={t.name}
                onClick={() => setTheme(t.id)}
                className={cn(
                  "h-5 w-5 rounded-full outline outline-1 -outline-offset-1 outline-[color:var(--color-border)] [corner-shape:round]",
                  theme === t.id && "outline-2 outline-offset-1 outline-tint"
                )}
                style={{
                  background: `linear-gradient(135deg, ${t.paper} 50%, ${t.ink} 50%)`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <ul
        ref={grid}
        className="mk-grid"
        data-names={names ? "" : undefined}
        data-guides={guides ? "" : undefined}
        style={
          {
            "--mk-ink": picked.ink,
            "--mk-paper": picked.paper,
            "--mk-text": picked.text,
          } as React.CSSProperties
        }
      >
        {MARKS.map((mark, at) => (
          <Tile key={mark.id} mark={mark} n={at + 1} />
        ))}
      </ul>
    </section>
  )
}
