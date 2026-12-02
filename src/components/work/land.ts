import { useEffect } from "react"

/**
 * Lands a chapter reached by its address (a row of the overview, a link
 * from elsewhere, a reload) where its name in the bar would: its top rule
 * on the docs' bar's bottom line. The router and the browser scroll to the
 * chapter once, before the page has settled (the bar is still growing its
 * second row, and what is above has not taken its height: on a phone a
 * figure's notes are listed under it only once it is running). So the
 * chapter is put back in place each time the page changes size, for a
 * moment, or until the visitor scrolls for themselves. Put the ref's
 * element round the chapters.
 */
export function useLandOnChapter(
  page: React.RefObject<HTMLElement | null>,
  key?: string
) {
  useEffect(() => {
    const el = page.current
    const id = decodeURIComponent(window.location.hash.slice(1))
    const chapter = id ? document.getElementById(id) : null
    if (!el || !chapter) return
    const align = () => {
      const margin = parseFloat(getComputedStyle(chapter).scrollMarginTop) || 0
      const off = chapter.getBoundingClientRect().top - margin
      if (Math.abs(off) > 0.5)
        window.scrollTo({ top: window.scrollY + off, behavior: "instant" })
    }
    // The observer also reports once when it starts watching.
    const observer = new ResizeObserver(align)
    observer.observe(el)
    const bar = document.querySelector("[data-docs-bar]")
    if (bar) observer.observe(bar)
    const events = ["wheel", "touchstart", "keydown", "pointerdown"]
    const stop = () => {
      observer.disconnect()
      window.clearTimeout(timer)
      for (const type of events) window.removeEventListener(type, stop)
    }
    const timer = window.setTimeout(stop, 2500)
    for (const type of events)
      window.addEventListener(type, stop, { passive: true })
    return stop
  }, [page, key])
}
