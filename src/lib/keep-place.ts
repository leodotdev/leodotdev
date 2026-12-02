import { flushSync } from "react-dom"

/**
 * Makes a change that resizes things up and down the page, and keeps what
 * the visitor is reading where it is in the window.
 *
 * The figures' settings do this: on a phone, turning the guided tours off
 * lists each figure's notes under it, and every figure above the one being
 * read grew, pushing it most of a screen down (browsers that anchor the
 * scroll themselves did not here, and Safari does not at all). The part
 * under the docs' bar is found before the change and put back where it was
 * after it, and again for a moment as what the change set off (a list
 * under a figure, a figure's new height) is laid out.
 */
export function keepPlace(change: () => void) {
  const bar =
    document.querySelector("[data-docs-bar]")?.getBoundingClientRect().bottom ??
    0
  const y = Math.min(window.innerHeight - 1, Math.max(0, bar) + 48)
  // The page's own content at that height (not a menu lying over it).
  const main = document.querySelector("main")
  const at = document
    .elementsFromPoint(Math.min(window.innerWidth / 2, 320), y)
    .find((el) => main?.contains(el) && el !== main)
  const anchor = at?.closest("figure, section, article") ?? at
  const before = anchor?.getBoundingClientRect().top
  flushSync(change)
  if (!anchor || before === undefined) return
  const settle = () => {
    const moved = anchor.getBoundingClientRect().top - before
    if (Math.abs(moved) >= 1)
      window.scrollBy({ top: moved, behavior: "instant" })
  }
  settle()
  // And for a moment after, each time the page changes size (a figure's
  // notes are listed a few frames on), unless the visitor moves the page.
  const sizes = new ResizeObserver(settle)
  sizes.observe(main ?? document.body)
  const stop = () => {
    sizes.disconnect()
    window.clearTimeout(end)
    for (const type of MOVES) window.removeEventListener(type, stop)
  }
  const end = window.setTimeout(stop, 900)
  for (const type of MOVES)
    window.addEventListener(type, stop, { passive: true })
}

const MOVES = ["wheel", "touchstart", "keydown"] as const
