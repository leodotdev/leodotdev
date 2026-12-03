import { useEffect, useMemo, useRef, useState } from "react"
import { TbPlayerPlayFilled, TbPlayerStopFilled } from "react-icons/tb"
import { MARKS } from "@/components/work/marks/data"
import type { Mark } from "@/components/work/marks/data"
import { GLYPHS } from "@/components/work/marks/glyphs"
import { cn } from "@/lib/utils"

// /work/marks' grid (styles in src/marks.css): every mark of the family as
// a tile (Leo, 2026-12-03: "it would be good to show them in a large grid.
// maybe some can have a play button that shows their evolutions, all my
// iterations and changes", then "they should all be vector svgs in the
// project, and subtheme able, and alongside their product names"). A mark
// is its SVG, drawn in the tile's ink on the tile's paper, which the theme
// dots at the top right of the grid set. A mark with iterations in the
// file has a play button: its frames are stepped through in the tile,
// oldest to newest, and the finished mark comes back at the end.
//
// The products' names are hidden (Leo, later that day: "hide the names and
// say why they are hidden"): they are Facebook's internal tools. Under a
// tile, where its name would be, is a bar about as long as the name, and
// the line over the grid says why. The names are not in the page's source
// either (data.ts): a mark is known by its number.

/** The tiles' themes: an ink on a paper. The first is the family's own:
    Core/Blue/60, the blue Leo named for all of them, on white. */
export const THEMES = [
  { id: "white", name: "Blue on White", ink: "#1877f2", paper: "#ffffff" },
  { id: "blue", name: "White on Blue", ink: "#ffffff", paper: "#1877f2" },
  { id: "gray", name: "Black on Gray", ink: "#1c1e21", paper: "#f0f2f5" },
  { id: "dark", name: "White on Black", ink: "#ffffff", paper: "#1c1e21" },
] as const

export type MarkTheme = (typeof THEMES)[number]["id"]

type Frame = { file: string; of: number; at: number }

const strip = (file: string) => `/work/marks/rows/${file}.webp`

const load = (src: string) =>
  new Promise<void>((done) => {
    const img = new Image()
    img.onload = img.onerror = () => done()
    img.src = src
  })

const two = (n: number) => String(n).padStart(2, "0")

function Tile({ mark }: { mark: Mark }) {
  const frames = useMemo<Array<Frame>>(
    () =>
      (mark.frames ?? []).flatMap(([file, of, start, count]) =>
        Array.from({ length: count }, (_, i) => ({ file, of, at: start + i }))
      ),
    [mark]
  )
  // The frame showing while its iterations play; none at rest.
  const [at, setAt] = useState<number | null>(null)
  const run = useRef(0)
  useEffect(() => {
    if (at === null) return
    // The whole run takes about four seconds, however many frames it has:
    // a few are lingered on, many go by quickly. The last one is held.
    const step = Math.min(280, Math.max(60, 4200 / frames.length))
    const last = at === frames.length - 1
    const timer = window.setTimeout(
      () => setAt(last ? null : at + 1),
      last ? 520 : step
    )
    return () => window.clearTimeout(timer)
  }, [at, frames.length])

  const play = async () => {
    if (at !== null) return setAt(null)
    const mine = ++run.current
    // (The strips are fetched first, so no frame is a blank.)
    await Promise.all(
      [...new Set(frames.map((f) => f.file))].map((f) => load(strip(f)))
    )
    if (mine === run.current) setAt(0)
  }

  const frame = at === null ? null : frames[at]
  const n = Number(mark.id.slice(1))
  return (
    <li className="mk-item">
      <div className="mk-tile" data-playing={frame ? "" : undefined}>
        <svg
          className="mk-mark"
          viewBox="0 0 24 24"
          // (As the file's own SVGs have it: a path with only a stroke is
          // not filled.)
          fill="none"
          role="img"
          aria-label={`Logo ${n} of ${MARKS.length}`}
          // (Its own SVG, from the file: src/components/work/marks/glyphs.ts.)
          dangerouslySetInnerHTML={{ __html: GLYPHS[mark.id] }}
        />
        {frame && (
          <i
            aria-hidden
            className="mk-frame"
            style={{
              maskImage: `url(${strip(frame.file)})`,
              WebkitMaskImage: `url(${strip(frame.file)})`,
              maskSize: `${frame.of * 100}% 100%`,
              WebkitMaskSize: `${frame.of * 100}% 100%`,
              maskPosition: `${frame.of > 1 ? (frame.at / (frame.of - 1)) * 100 : 0}% 0`,
              WebkitMaskPosition: `${frame.of > 1 ? (frame.at / (frame.of - 1)) * 100 : 0}% 0`,
            }}
          />
        )}
        {at !== null && (
          <span aria-hidden className="mk-count">
            {two(at + 1)} / {two(frames.length)}
          </span>
        )}
        {frames.length > 2 && (
          <button
            type="button"
            className="mk-play"
            aria-label={
              at === null
                ? `Play logo ${n}’s ${frames.length} iterations`
                : `Stop logo ${n}’s iterations`
            }
            onClick={() => void play()}
          >
            {at === null ? <TbPlayerPlayFilled /> : <TbPlayerStopFilled />}
          </button>
        )}
      </div>
      {/* (Where the product's name would be: hidden, see above.) */}
      <span aria-hidden className="mk-name" data-size={mark.name} />
    </li>
  )
}

/** The family, with its theme dots. */
export function MarkGrid() {
  const [theme, setTheme] = useState<MarkTheme>("white")
  const picked = THEMES.find((t) => t.id === theme) ?? THEMES[0]
  const played = MARKS.filter((m) => (m.frames?.length ?? 0) > 0).length
  return (
    <section className="pb-12">
      {/* The theme dots at the top right, beside the section's name, as the
          other projects have theirs in their bars (Leo, 2026-12-03: "sub
          theme switcher here shoul dbe like our others (to the top right,
          to the right of the family)"). */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-1 pb-8">
        <h2 className="font-semibold">The Family</h2>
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
        <p className="col-span-2 max-w-cols-9 text-xs text-pretty text-muted-foreground">
          {MARKS.length} logos, one for each product. {played} of them can be
          played back through the iterations that led to them. The products’
          names are hidden: these are internal tools, and their names are
          Facebook’s to share, not mine.
        </p>
      </div>
      <ul
        className="mk-grid"
        style={
          {
            "--mk-ink": picked.ink,
            "--mk-paper": picked.paper,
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
