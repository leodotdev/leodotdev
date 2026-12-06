import { useEffect, useRef, useState } from "react"
import { createPortal, flushSync } from "react-dom"
import { useFrame } from "@/components/work/claude/frame"
import { wave } from "@/lib/wave"

/**
 * A figure that shows the types of one thing one at a time (Leo,
 * 2026-12-04: one figure in place of a figure for each). Each type plays a
 * round of the demo cursor's steps, and then the next type comes in on the
 * wave over the figure's box. Under the figure, on the line with its
 * layout's name, the types are named, the one showing marked; a press on
 * another shows it, and the figure then stays on the visitor's pick.
 *
 * Give the figure's `DemoCursor` `onRound`, and, where each type has steps
 * of its own, `key={type}`: the cursor starts again with the new type's
 * steps (a cursor's first round of each start is its type's own, and only
 * a round after it brings the next type). Put `mark` and `names` anywhere
 * inside the figure.
 */
export function useTypes<T extends string>(
  types: ReadonlyArray<readonly [T, string]>
) {
  const [type, setType] = useState<T>(types[0][0])
  // (The line under the figure, looked for from the mark: only for a figure
  // whose frame does not hand it over, `Names` below.)
  const [found, setFound] = useState<HTMLElement | null>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const picked = useRef(false)
  useEffect(() => {
    setFound(
      marker.current
        ?.closest("figure")
        ?.querySelector<HTMLElement>(":scope > .fig-size") ?? null
    )
  }, [])
  const show = (next: T) => {
    if (next === type) return
    const figure = marker.current?.closest("figure")
    const box =
      figure?.querySelector(".cds-resize") ??
      figure?.querySelector("[data-figure]")
    void wave(box ?? null, () => flushSync(() => setType(next)))
  }
  const onRound = (round: number) => {
    if (round === 0 || picked.current) return
    const i = types.findIndex(([t]) => t === type)
    show(types[(i + 1) % types.length][0])
  }
  // (`data-types`: the line under the figure is kept for the names from the
  // server's HTML on, `.fig-size`.)
  const mark = <span ref={marker} hidden data-types="" />
  const names = (
    <Names
      types={types}
      type={type}
      found={found}
      pick={(t) => {
        picked.current = true
        show(t)
      }}
    />
  )
  return { type, onRound, mark, names }
}

/**
 * The types' names, on the line under the figure. The line comes from the
 * figure's frame, as it does for the layout's name (`Resizable`), so the
 * two are written in one render: the line is centered as a whole, and names
 * arriving a few frames after the layout's moved it over (Leo, 2026-12-06:
 * "fig captions arent staying centered").
 */
function Names<T extends string>({
  types,
  type,
  found,
  pick,
}: {
  types: ReadonlyArray<readonly [T, string]>
  type: T
  found: HTMLElement | null
  pick: (type: T) => void
}) {
  const line = useFrame().note ?? found
  return (
    line &&
    createPortal(
      <span className="fig-type">
        {types.map(([t, name]) => (
          <button
            key={t}
            type="button"
            aria-pressed={t === type}
            onClick={() => pick(t)}
          >
            {name}
          </button>
        ))}
      </span>,
      line
    )
  )
}

/**
 * The types of a figure laid out in one grid cell, only the one showing
 * seen: the others keep the figure as tall as the tallest, so a type coming
 * in never changes its height (`data-sizer`, which the demo cursor and the
 * spotlight pass over).
 */
export function TypeStack<T extends string>({
  type,
  of,
  className,
}: {
  type: T
  of: Record<T, React.ReactNode>
  className?: string
}) {
  return (
    <div className={className ?? "grid items-center"}>
      {(Object.keys(of) as Array<T>).map((t) => (
        <div
          key={t}
          className={
            t === type ? "[grid-area:1/1]" : "invisible [grid-area:1/1]"
          }
          data-sizer={t === type ? undefined : ""}
          aria-hidden={t === type ? undefined : true}
          inert={t !== type}
        >
          {of[t]}
        </div>
      ))}
    </div>
  )
}
