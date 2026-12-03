import { useEffect, useRef, useState } from "react"
import { TbPlayerPlayFilled, TbPlayerStopFilled } from "react-icons/tb"
import { MARKS } from "@/components/work/marks/data"
import type { Mark } from "@/components/work/marks/data"
import { GLYPHS } from "@/components/work/marks/glyphs"
import { notify } from "@/components/ui/toast"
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
// some are 2 lines"): the tile becomes the lockup's own frame, 200 by 80
// in the file, with everything in it at the file's sizes: the mark 24, the
// name beside it in type half that. The name is drawn as type would be
// set, a bar to a word (Leo, later: "make them look more real on name
// view"; it was one pill in three lengths): each bar as wide as its word,
// a space apart, breaking onto a second line where the name is too long
// for one, with the small line some lockups have over the name in smaller
// type. The names stay hidden either way.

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

// A name's bars are set like type: a space apart, in lines no longer than
// the lockup has room for (both in ems of the name's type).
const SPACE = 0.27
const MEASURE = 12

/** How wide a name's block is: the narrowest it can be without taking more
    lines than it needs, so its lines come out about even and the lockup
    can be centered on what is really there. */
function measureOf(words: Array<number>) {
  const linesAt = (limit: number) => {
    let lines = 1
    let at = 0
    for (const w of words) {
      const next = at === 0 ? w : at + SPACE + w
      if (at > 0 && next > limit) {
        lines += 1
        at = w
      } else at = next
    }
    return lines
  }
  const lines = linesAt(MEASURE)
  const longest = Math.max(...words)
  let best = MEASURE
  for (let i = 0; i < words.length; i++) {
    let run = 0
    for (let j = i; j < words.length; j++) {
      run += words[j] + (j > i ? SPACE : 0)
      if (run < best && run >= longest && linesAt(run + 0.001) <= lines)
        best = run
    }
  }
  return Math.round(best * 100) / 100 + 0.02
}

function Words({
  words,
  className,
}: {
  words: Array<number>
  className: string
}) {
  return (
    <span className={className} style={{ maxWidth: `${measureOf(words)}em` }}>
      {words.map((w, i) => (
        <i key={i} style={{ width: `${w}em` }} />
      ))}
    </span>
  )
}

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
          {/* (Where the name is set in a lockup: a bar to a word, since the
              names are hidden. Only with the switch on.) */}
          <span aria-hidden className="mk-words">
            {mark.over && <Words className="mk-over" words={mark.over} />}
            <Words className="mk-line" words={mark.words} />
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

/** The family, with its theme dots. */
export function MarkGrid() {
  const [theme, setTheme] = useState<MarkTheme>("white")
  // The lockups: each mark with its name's bars beside it.
  const [names, setNames] = useState(false)
  const picked = THEMES.find((t) => t.id === theme) ?? THEMES[0]
  const played = MARKS.filter((m) => (m.frames ?? 0) > 2).length
  return (
    <section className="pb-12">
      {/* The theme dots at the top right, beside the section's name, as the
          other projects have theirs in their bars (Leo, 2026-12-03: "sub
          theme switcher here shoul dbe like our others (to the top right,
          to the right of the family)"). */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-1 pb-8">
        <h2 className="font-semibold">The Family</h2>
        <div className="flex shrink-0 items-center gap-6">
          <button
            type="button"
            role="switch"
            aria-checked={names}
            onClick={() => {
              setNames(!names)
              notify(`Name placeholders turned ${names ? "off" : "on"}`)
            }}
            className={cn(
              "flex items-center gap-2 text-xs",
              names ? "text-foreground" : "text-muted-foreground"
            )}
          >
            Names
            <span
              aria-hidden
              className={cn(
                "relative h-4 w-7 rounded-full transition-colors duration-150 [corner-shape:round]",
                names ? "bg-tint" : "bg-border"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-background transition-[translate] duration-150 ease-out [corner-shape:round]",
                  names && "translate-x-3"
                )}
              />
            </span>
          </button>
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
        <p className="col-span-2 max-w-cols-9 text-xs text-pretty text-muted-foreground">
          {MARKS.length} logos, one for each product. {played} of them can be
          played back through the iterations that led to them. The products’
          names are hidden: these are internal tools, and their names are
          Facebook’s to share, not mine.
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
