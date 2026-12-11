import { useEffect } from "react"

/**
 * A picture on the Stage brought up large in place, in the Stage, and put
 * back, where a lightbox used to open over the window (Leo, 2026-12-10:
 * "get rid of all lightboxes, find away to just grow them into the stage
 * and then shrink them back, like we did with overview hscroll"). A press
 * on something matching `pick` inside `root` springs it up from where it
 * is to as much of the Stage's view as its shape allows; a press on it or
 * anywhere else, Escape, or the view scrolling sends it back. It only
 * moves by `transform`, so nothing round it is laid out again. Styles:
 * `[data-raise]` in src/stage.css.
 */
export function useRaise(
  root: React.RefObject<HTMLElement | null>,
  pick: string
) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    let up: HTMLElement | null = null
    let anchor = 0
    const lower = () => {
      if (!up) return
      const was = up
      up = null
      delete was.dataset.up
      was.style.transform = ""
      if (document.activeElement === was) was.blur()
      // (Over its neighbors until it is back in line.)
      window.setTimeout(() => {
        if (was !== up) delete was.dataset.raise
      }, 280)
    }
    const raise = (it: HTMLElement) => {
      lower()
      const view = it.closest(".stg-view")?.getBoundingClientRect()
      if (!view) return
      const box = it.getBoundingClientRect()
      // How much the ground it is laid out on is drawn smaller (`zoom`).
      const k = box.width / (it.offsetWidth || 1) || 1
      // The view less its paddings: the timeline lies over its foot.
      const room = {
        left: view.left + 24,
        top: view.top + 8,
        width: view.width - 48,
        height: view.height - 96,
      }
      const scale = Math.min(room.width / box.width, room.height / box.height)
      if (scale <= 1.02) return
      const dx = room.left + room.width / 2 - (box.left + box.width / 2)
      const dy = room.top + room.height / 2 - (box.top + box.height / 2)
      up = it
      // (In a row that drifts, the keyboard's focus is what holds the row
      // still while something of it is up; and the row's place then, so a
      // scroll of it sends the thing back.)
      it.focus({ preventScroll: true })
      anchor = el.scrollLeft
      it.dataset.raise = ""
      it.dataset.up = ""
      it.style.transform = `translate(${(dx / k).toFixed(1)}px, ${(dy / k).toFixed(1)}px) scale(${scale.toFixed(4)})`
    }
    const click = (e: MouseEvent) => {
      const it = (e.target as Element).closest<HTMLElement>(pick)
      if (!it || !el.contains(it) || it === up) lower()
      else raise(it)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") lower()
    }
    const view = el.closest(".stg-view")
    // Where the root is itself a row that scrolls sideways.
    const moved = () => {
      if (up && Math.abs(el.scrollLeft - anchor) > 48) lower()
    }
    el.addEventListener("scroll", moved, { passive: true })
    document.addEventListener("click", click)
    document.addEventListener("keydown", key)
    view?.addEventListener("scroll", lower, { passive: true })
    window.addEventListener("resize", lower)
    return () => {
      el.removeEventListener("scroll", moved)
      document.removeEventListener("click", click)
      document.removeEventListener("keydown", key)
      view?.removeEventListener("scroll", lower)
      window.removeEventListener("resize", lower)
    }
  }, [root, pick])
}
