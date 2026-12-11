import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

// A bento tile's show reel (Leo, 2026-12-10: "each bento should be a little
// show reel of that component… smooth motion graphics, in our case showing
// the different variants and properties. the democursor should still be
// hopping by each and interacting"): a tile goes through a few scenes, one
// at a time in the one place, each named at the tile's top right. Styles:
// `.stg-reel*`, `.stg-scene`, and `.stg-pop` in src/stage.css.

/**
 * Which of `count` things is showing, moving on every `time` ms. It holds
 * while the tile is in use, so nothing is taken from under a pointer: the
 * visitor's on the tile, or the demo cursor's on something in it (which it
 * marks `data-state`). It does not move under reduced motion or while the
 * page is hidden.
 */
// How much longer a scene stays than its tile asks for (Leo, 2026-12-11:
// "scale back the animation in general here"): the tiles turned every
// three seconds or so, eight of them at once.
const PACE = 2.4

export function useReel(count: number, base = 2800, delay = 0) {
  const time = base * PACE
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (count < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer = 0
    const tick = () => {
      const el = ref.current
      const tile = el?.closest<HTMLElement>("[data-figure]") ?? el
      const held =
        document.hidden ||
        !tile ||
        tile.matches(":hover") ||
        [...tile.querySelectorAll('[data-state="hover"]')].some(
          (on) => !on.closest("[data-fixed]")
        )
      if (!held) setAt((now) => (now + 1) % count)
      timer = window.setTimeout(tick, time)
    }
    timer = window.setTimeout(tick, time + delay)
    return () => window.clearTimeout(timer)
  }, [count, time, delay])
  return { at, ref, setAt }
}

export type Scene = { name: string; view: React.ReactNode }

/**
 * A tile's scenes, one showing. Every scene is laid out in the one grid
 * cell, so the tile never changes size; the ones not showing are marked
 * `data-sizer`, which the demo cursor passes over, and are inert.
 */
export function Reel({
  scenes,
  time,
  delay,
  className,
}: {
  scenes: Array<Scene>
  time?: number
  /** Added before its first change, so the tiles do not turn together. */
  delay?: number
  className?: string
}) {
  const { at, ref, setAt } = useReel(scenes.length, time, delay)
  return (
    <div ref={ref} className={cn("stg-reel", className)}>
      {scenes.map((scene, i) => (
        <div
          key={i}
          className="stg-scene"
          data-on={i === at ? "" : undefined}
          data-sizer={i === at ? undefined : ""}
          inert={i !== at}
        >
          {scene.view}
        </div>
      ))}
      <span className="stg-reel-name">
        {/* A dot to each scene, the one showing filled, where a tile has
            more than one (Leo, 2026-12-11: "if tiles have multiple slides,
            show dots alongside these captions", then "i should be able to
            click the inactive dots to get to them"). The pointer on the
            tile holds the reel, so a scene gone to stays. */}
        {scenes.length > 1 && (
          <span className="stg-reel-dots">
            {scenes.map((scene, i) => (
              <button
                key={i}
                type="button"
                aria-label={scene.name}
                aria-current={i === at ? "true" : undefined}
                data-on={i === at ? "" : undefined}
                onClick={() => setAt(i)}
              />
            ))}
          </span>
        )}
        <span aria-hidden>{scenes[at].name}</span>
      </span>
    </div>
  )
}

/** One of a scene's things, arriving a beat after the one before it. */
export const pop = (i: number) => ({ "--i": i }) as React.CSSProperties

/**
 * A component's states side by side, each under its name, as the systems'
 * Figma files set them out (Leo, 2026-12-10: "show more states, like how
 * figma has"). `rows` sets them one under another, the name before each,
 * for fields too wide to sit side by side in a tile. A state shown here is
 * drawn that way for good (`data-fixed`), so it does not hold the reel as a
 * thing the demo cursor is on does.
 */
export function States({
  items,
  zoom,
  rows,
}: {
  items: Array<[name: string, thing: React.ReactNode]>
  /** Draws the things smaller, where the tile has no room for them. */
  zoom?: number
  rows?: boolean
}) {
  return (
    <div className="stg-states" data-rows={rows ? "" : undefined}>
      {items.map(([name, thing], i) => (
        <div key={i} className="stg-state stg-pop" style={pop(i * 3)}>
          <div className="stg-state-thing" data-fixed style={{ zoom }}>
            {thing}
          </div>
          <span className="stg-state-name">{name}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * A component's variants down the side and its states across the top, as
 * the Anthropic.com file's "Button Interactive States" board sets them out
 * (Leo, 2026-12-10, with a link to that board). Every cell is drawn in its
 * state for good, as `States`' are.
 */
export function Matrix({
  cols,
  rows,
  zoom,
}: {
  cols: Array<string>
  rows: Array<[name: string, cells: Array<React.ReactNode>]>
  zoom?: number
}) {
  return (
    <div
      className="stg-matrix"
      style={{ "--n": cols.length } as React.CSSProperties}
    >
      <span />
      {cols.map((name, i) => (
        <span key={name} className="stg-state-name stg-pop" style={pop(i * 2)}>
          {name}
        </span>
      ))}
      {rows.map(([name, cells], r) => (
        <div key={name} className="stg-matrix-row">
          <span className="stg-state-name stg-pop" style={pop(r * 3)}>
            {name}
          </span>
          {cells.map((cell, c) => (
            <div
              key={c}
              className="stg-matrix-cell stg-pop"
              data-fixed
              style={{ ...pop(r * 3 + c + 1), zoom }}
            >
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * A tile's views all at once, where a `Reel` shows them one at a time
 * (Leo, 2026-12-11, of the buttons and the forms, then "do the same for
 * the other tiles": as much of a thing as the tile can show at once, with
 * no labels): the same list of scenes, each laid out in its place, in a
 * column, a row, or two columns. A scene's name is not shown; it is the
 * part's label for a screen reader.
 */
export function Board({
  scenes,
  lay = "column",
  gap = 16,
}: {
  scenes: Array<{ name: string; view: React.ReactNode }>
  lay?: "column" | "row" | "grid"
  gap?: number
}) {
  return (
    <div className="stg-board" data-lay={lay} style={{ gap }}>
      {scenes.map((scene) => (
        <div
          key={scene.name}
          role="group"
          aria-label={scene.name}
          className="stg-board-part"
        >
          {scene.view}
        </div>
      ))}
    </div>
  )
}
