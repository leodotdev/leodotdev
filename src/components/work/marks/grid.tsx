import { useEffect, useId, useRef, useState } from "react"
import {
  TbInfoCircle,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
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
// file has a play button: its frames are stepped through in the tile,
// oldest to newest, and the finished mark comes back at the end. The
// frames are vectors too (Leo, 2026-12-03: "playing through the
// iteractions, they should be vector too"), in the tile's ink and paper
// like the mark: a mark's are one JSON file of SVG markup
// (public/work/marks/frames/<id>.json), fetched when it is first played.
// The nested rings he drew under some frames as a guide are not in them
// (Leo, 2026-12-03: "you can get rid of the nested circle rings"): the
// script that cuts the frames leaves them out.
//
// The products' names are hidden (Leo, later that day: "hide the names and
// say why they are hidden"): they are Facebook's internal tools, and the
// line over the grid says so. The names are not in the page's source
// either (data.ts): a mark is known by its number. The grid shows the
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
// it back). The line over the grid says they are stand-ins, and so does
// the switch: it is labelled "Fake names", with an info mark after it whose
// tooltip says why (Leo, 2026-12-03: "call it fake names with a little info
// with tooltip"). The lockups are three across from a tablet up (Leo, the
// same message: "the grid can go 3 col when names are active"; four on a
// desktop until then).

/** The tiles' themes: an ink on a paper, and the tone a lockup's name is
    set in. The first is the family's own: Core/Blue/60, the blue Leo named
    for all of them, on white. */
export const THEMES = [
  {
    id: "white",
    name: "Blue on White",
    ink: "#1877f2",
    paper: "#ffffff",
    text: "#444950",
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

function Tile({ mark }: { mark: Mark }) {
  const count = mark.frames ?? 0
  const [frames, setFrames] = useState<Array<string> | null>(null)
  // The frame showing while its iterations play; none at rest.
  const [at, setAt] = useState<number | null>(null)
  const run = useRef(0)
  const total = frames?.length ?? count
  useEffect(() => {
    if (at === null) return
    // The whole run takes about four seconds, however many frames it has:
    // a few are lingered on, many go by quickly. The last one is held.
    const step = Math.min(280, Math.max(60, 4200 / total))
    const last = at >= total - 1
    const timer = window.setTimeout(
      () => setAt(last ? null : at + 1),
      last ? 520 : step
    )
    return () => window.clearTimeout(timer)
  }, [at, total])

  const play = async () => {
    const mine = ++run.current
    if (at !== null) return setAt(null)
    const got = await framesOf(mark.id)
    if (mine !== run.current || got.length === 0) return
    setFrames(got)
    setAt(0)
  }

  const frame = at === null ? undefined : frames?.[at]
  const n = Number(mark.id.slice(1))
  return (
    <li className="mk-item">
      <div className="mk-tile" data-playing={frame ? "" : undefined}>
        <div className="mk-lock">
          <div className="mk-art">
            <svg
              className="mk-mark"
              viewBox="0 0 24 24"
              // (As the file's own SVGs have it: a path with only a stroke
              // is not filled.)
              fill="none"
              role="img"
              aria-label={`Logo ${n} of ${MARKS.length}`}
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
        {at !== null && (
          <span aria-hidden className="mk-count">
            {two(at + 1)} / {two(total)}
          </span>
        )}
        {count > 2 && (
          <button
            type="button"
            className="mk-play"
            aria-label={
              at === null
                ? `Play logo ${n}’s ${count} iterations`
                : `Stop logo ${n}’s iterations`
            }
            onPointerEnter={() => void framesOf(mark.id)}
            onClick={() => void play()}
          >
            {at === null ? <TbPlayerPlayFilled /> : <TbPlayerStopFilled />}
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
        Made-up names that stand in for the real ones. These are
        Facebook’s internal tools, and their names aren’t mine to share.
      </TooltipContent>
    </Tooltip>
  )
}

/** The family, with its theme dots. */
export function MarkGrid() {
  const [theme, setTheme] = useState<MarkTheme>("white")
  // The lockups: each mark with a made-up name beside it.
  const [names, setNames] = useState(false)
  const switchId = useId()
  const picked = THEMES.find((t) => t.id === theme) ?? THEMES[0]
  const played = MARKS.filter((m) => (m.frames ?? 0) > 2).length
  return (
    <section className="pb-12">
      {/* The theme dots at the top right, beside the section's name, as the
          other projects have theirs in their bars (Leo, 2026-12-03: "sub
          theme switcher here shoul dbe like our others (to the top right,
          to the right of the family)"). On a phone, where the switch and
          the dots leave the name no room beside them, they are a row of
          their own under it, the switch at one end and the dots at the
          other. */}
      <div className="grid grid-cols-1 items-start gap-x-6 gap-y-1 pb-8 sm:grid-cols-[minmax(0,1fr)_auto]">
        <h2 className="font-semibold">The Family</h2>
        <div className="flex shrink-0 items-center justify-between gap-6 max-sm:py-2">
          {/* The switch: its label, the info mark, then the switch itself,
              which the label also presses. */}
          <div
            className={cn(
              "flex items-center gap-2 text-xs",
              names ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <label htmlFor={switchId} className="cursor-pointer">
              Fake names
            </label>
            <WhyFake />
            <button
              id={switchId}
              type="button"
              role="switch"
              aria-checked={names}
              onClick={() => {
                setNames(!names)
                notify(`Fake names turned ${names ? "off" : "on"}`)
              }}
              className={cn(
                "relative h-4 w-7 rounded-full transition-colors duration-150 [corner-shape:round] before:absolute before:-inset-2 before:content-['']",
                names ? "bg-tint" : "bg-border"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-background transition-[translate] duration-150 ease-out [corner-shape:round]",
                  names && "translate-x-3"
                )}
              />
            </button>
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
        <p className="max-w-cols-9 sm:col-span-2 text-xs text-pretty text-muted-foreground">
          {MARKS.length} logos, one for each product. {played} of them can be
          played back through the iterations that led to them. The products’
          names are hidden: these are internal tools, and their names are
          Facebook’s to share, not mine. Fake names sets each logo beside a
          made-up name of the same kind, as its lockup would read.
        </p>
      </div>
      <ul
        className="mk-grid"
        data-names={names ? "" : undefined}
        style={
          {
            "--mk-ink": picked.ink,
            "--mk-paper": picked.paper,
            "--mk-text": picked.text,
          } as React.CSSProperties
        }
      >
        {MARKS.map((mark) => (
          <Tile key={mark.id} mark={mark} />
        ))}
      </ul>
    </section>
  )
}
