import { useEffect, useId, useState } from "react"

/**
 * The parts a figure is about, picked out of the page they are shown in
 * (Leo, 2026-12-04: "instead of 2 figs, 1 showing component, 1 showing use
 * case preview, just show the preview and start by highlighting the
 * component(s) being discussed… by dimming the rest of preview except the
 * componen(s), until the democursor gets to step 2 or 3"). A veil in the
 * figure's own ground lies over the rest of the preview, washing it back,
 * with a hole round each part, a little larger than the part and with its
 * corners. It fades in and out; the demo cursor says when (`spot` and
 * `spotUntil` on `DemoCursor`). The parts are measured every frame while it
 * shows, since a figure moves under it (it narrows, a carousel turns).
 */
export function Spotlight({
  root,
  spot,
  on,
}: {
  /** The figure's box the veil covers (the demo cursor's own element). */
  root: HTMLElement
  /** The parts, as a selector in the figure, or the one part itself (the
   *  part a note is about). */
  spot: string | Element
  on: boolean
}) {
  const [shape, setShape] = useState<{
    w: number
    h: number
    holes: Array<[number, number, number, number, number]>
    /** Where the veil starts: under a browser's bar, which is not the page. */
    top: number
  } | null>(null)
  // The veil's mask (an id fit for `url(#…)`).
  const mask = `cds-spot-${useId().replace(/[^\w-]/g, "")}`
  // (Kept drawn while it fades out.)
  const [shown, setShown] = useState(on)
  if (on && !shown) setShown(true)
  useEffect(() => {
    if (on) return
    const t = window.setTimeout(() => setShown(false), 500)
    return () => window.clearTimeout(t)
  }, [on])
  useEffect(() => {
    if (!shown) return
    let frame = 0
    let last = ""
    const measure = () => {
      frame = requestAnimationFrame(measure)
      const box = root.getBoundingClientRect()
      // The root's own pixels, before the figure's scale.
      const k = box.width / (root.offsetWidth || 1) || 1
      const pad = 8
      const parts =
        typeof spot === "string"
          ? Array.from(root.querySelectorAll(spot)).filter(
              (el) => !el.closest("[data-sizer]")
            )
          : [spot]
      const holes = parts.flatMap((el) => {
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.height < 1) return []
        const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
        return [
          [
            Math.round((r.left - box.left) / k - pad),
            Math.round((r.top - box.top) / k - pad),
            Math.round(r.width / k + pad * 2),
            Math.round(r.height / k + pad * 2),
            Math.min(radius + pad, 40),
          ] as [number, number, number, number, number],
        ]
      })
      const bar = root.querySelector(".pl-safari-box")?.getBoundingClientRect()
      const next = {
        w: root.offsetWidth,
        h: root.offsetHeight,
        holes,
        top: bar ? Math.max(0, Math.round((bar.bottom - box.top) / k)) : 0,
      }
      const key = JSON.stringify(next)
      if (key === last) return
      last = key
      setShape(next)
    }
    frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [root, spot, shown])

  if (!shown || !shape) return null
  const { w, h, holes, top } = shape
  const round = ([x, y, rw, rh, r]: (typeof holes)[number]) => {
    const c = Math.min(r, rw / 2, rh / 2)
    return `M${x + c},${y}H${x + rw - c}A${c},${c} 0 0 1 ${x + rw},${y + c}V${y + rh - c}A${c},${c} 0 0 1 ${x + rw - c},${y + rh}H${x + c}A${c},${c} 0 0 1 ${x},${y + rh - c}V${y + c}A${c},${c} 0 0 1 ${x + c},${y}Z`
  }
  return (
    <svg
      aria-hidden
      className="cds-spot"
      data-on={on || undefined}
      // A note's part: the rest is shaded, not only washed back.
      data-shade={typeof spot === "string" ? undefined : ""}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
    >
      {/* The holes are cut by a mask, so where two of them meet or one
          lies over another (a menu opening under its header) they join:
          cut as one path's even-odd holes, their overlap was veiled again. */}
      <mask id={mask}>
        <rect y={top} width={w} height={Math.max(0, h - top)} fill="#fff" />
        {holes.map((hole, i) => (
          <path key={i} d={round(hole)} fill="#000" />
        ))}
      </mask>
      <rect
        y={top}
        width={w}
        height={Math.max(0, h - top)}
        mask={`url(#${mask})`}
      />
    </svg>
  )
}
