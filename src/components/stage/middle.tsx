import { useLayoutEffect, useRef } from "react"

/**
 * Where a bento is wider than the Stage has room for, its part scrolls
 * sideways (Leo, 2026-12-10: "these bentos can expand/overflow x from the
 * center… on tablet it might definitely overflow and trigger hscroll,
 * which is okay"): this starts that scroll in the middle, so the bento
 * runs out of both sides alike. It draws nothing.
 */
export function Middle() {
  const mark = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const part = mark.current?.closest(".stg-part")
    if (!part) return
    // Again as the Stage is resized, until the visitor has scrolled it.
    let own = false
    const center = () => {
      if (!own) part.scrollLeft = (part.scrollWidth - part.clientWidth) / 2
    }
    const mine = () => {
      own = true
    }
    center()
    const watch = new ResizeObserver(center)
    watch.observe(part)
    part.addEventListener("wheel", mine, { passive: true })
    part.addEventListener("touchstart", mine, { passive: true })
    return () => {
      watch.disconnect()
      part.removeEventListener("wheel", mine)
      part.removeEventListener("touchstart", mine)
    }
  }, [])
  return <i ref={mark} hidden />
}
