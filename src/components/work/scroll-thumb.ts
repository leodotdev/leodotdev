import { useEffect, useRef } from "react"

/**
 * A preview's scrollbar: whatever scrolls up and down inside the preview
 * shows a thumb at its right edge while it scrolls, as a system's does, and
 * for a moment after (Leo, 2026-12-03: "previews that have scrolling should
 * show their scrollbars when scrolling"). The previews' own scrollbars are
 * hidden, since a classic one takes room the designs do not have; this is
 * one thumb for the whole preview, drawn over it and moved to whichever of
 * its lists is scrolling, by the visitor or by the demo cursor.
 *
 * Give it the preview's root (positioned, and clipping), and put the ref it
 * returns on an empty `<i className="scroll-thumb" aria-hidden />` inside
 * that root (styled in src/styles.css). The thumb is in the preview's text
 * color, so it shows on a dark or a light one. The Templates' windows have
 * a scrollbar of their own, which can be dragged (`TemplateWindow`).
 */
export function useScrollThumb(root: React.RefObject<HTMLElement | null>) {
  const thumb = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = root.current
    const bar = thumb.current
    if (!el || !bar) return
    let timer = 0
    const onScroll = (e: Event) => {
      const box = e.target
      if (!(box instanceof HTMLElement) || !el.contains(box) || box === el)
        return
      const max = box.scrollHeight - box.clientHeight
      // (A row that scrolls sideways, or a box with nothing to scroll.)
      if (max <= 1) return
      const frame = el.getBoundingClientRect()
      // The preview is drawn scaled: these are its own pixels.
      const k = frame.width / el.offsetWidth || 1
      const at = box.getBoundingClientRect()
      const view = at.height / k
      const size = Math.max(24, (view * box.clientHeight) / box.scrollHeight)
      const x = (at.right - frame.left) / k - 9
      const y =
        (at.top - frame.top) / k + 3 + (box.scrollTop / max) * (view - size - 6)
      bar.style.height = `${size}px`
      bar.style.translate = `${x}px ${y}px`
      bar.setAttribute("data-on", "")
      window.clearTimeout(timer)
      timer = window.setTimeout(() => bar.removeAttribute("data-on"), 900)
    }
    el.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      window.clearTimeout(timer)
      el.removeEventListener("scroll", onScroll, { capture: true })
    }
  }, [root])
  return thumb
}
