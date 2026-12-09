import { createContext, useContext, useEffect } from "react"

/**
 * Where the figures' own scrolls are simply live, with no click first (the
 * Stage; Leo, 2026-12-09: "remove click to scroll juast have nested
 * scrolling in the stage").
 */
export const FreeScroll = createContext(false)

/**
 * Click to scroll, for every figure with something in it that scrolls up
 * and down on its own (Leo, 2026-12-04: "figures with nested scrolling
 * should have the same ux everywhere, which i think is click to scroll";
 * the Templates' windows had it alone, from 2026-12-01: `TemplateWindow`).
 *
 * At rest a wheel or a touch over the figure scrolls the page, not a list
 * inside it: each box in the figure that scrolls up and down and has more
 * than it shows is marked `data-nest`, and a rule in src/styles.css hides
 * its overflow while its figure is at rest, which script (a demo cursor, a
 * scrollbar of its own) can still move. A real press inside the figure makes
 * it live (`data-live` on the figure: its boxes scroll), until the pointer
 * leaves it, something outside it is pressed, or Escape. A wheel turned
 * over such a box at rest brings up "Click to scroll" for a moment
 * (`.nest-hint`), and a wheel over a box not marked yet is handed to the
 * page by hand.
 *
 * The boxes are found again as the figure changes (a list that opens, a
 * layout that narrows), while it is on screen. A box once marked keeps its
 * mark: its own overflow, hidden by the rule, no longer says it scrolls.
 */
export function useNestedScroll(root: HTMLElement | null | undefined) {
  const free = useContext(FreeScroll)
  useEffect(() => {
    if (!root || free) return
    root.setAttribute("data-nest-root", "")
    const hint = document.createElement("span")
    hint.className = "nest-hint"
    hint.setAttribute("aria-hidden", "true")
    hint.textContent = matchMedia("(pointer: coarse)").matches
      ? "Tap to scroll"
      : "Click to scroll"
    root.appendChild(hint)

    // Whether `el` scrolls up and down and has more than it shows.
    const scrolls = (el: Element) => {
      if (el.hasAttribute("data-nest")) return true
      if (el.scrollHeight <= el.clientHeight + 1) return false
      const y = getComputedStyle(el).overflowY
      return y === "auto" || y === "scroll"
    }
    let last = 0
    let queued = 0
    const scan = () => {
      queued = 0
      last = performance.now()
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT)
      for (let el = walker.nextNode(); el; el = walker.nextNode()) {
        const box = el as Element
        // (A template's window keeps its own click to scroll.)
        if (box.classList.contains("cds-tpl-window")) continue
        if (!box.hasAttribute("data-nest") && scrolls(box))
          box.setAttribute("data-nest", "")
      }
    }
    const queue = () => {
      if (queued) return
      queued = window.setTimeout(
        scan,
        Math.max(0, 400 - (performance.now() - last))
      )
    }
    const changes = new MutationObserver(queue)
    const sizes = new ResizeObserver(queue)
    const seen = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        queue()
        changes.observe(root, { childList: true, subtree: true })
        sizes.observe(root)
      } else {
        changes.disconnect()
        sizes.disconnect()
      }
    })
    seen.observe(root)

    const live = (on: boolean) => {
      root.toggleAttribute("data-live", on)
      if (on) hint.removeAttribute("data-shown")
    }
    // The demo cursor's clicks are not a visitor's: only a real press counts.
    const press = (e: PointerEvent) => {
      if (e.isTrusted) live(true)
    }
    // (A finger lifted "leaves" too: on touch only a press outside ends it.)
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") live(false)
    }
    const outside = (e: PointerEvent) => {
      if (e.isTrusted && e.target instanceof Node && !root.contains(e.target))
        live(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") live(false)
    }
    let note = 0
    const wheel = (e: WheelEvent) => {
      if (root.hasAttribute("data-live") || !(e.target instanceof Element))
        return
      let nested = false
      for (
        let el: Element | null = e.target;
        el && el !== root;
        el = el.parentElement
      ) {
        if (el.classList.contains("cds-tpl-window")) return
        if (scrolls(el)) {
          nested = true
          if (!el.hasAttribute("data-nest")) {
            // Not marked yet: this turn goes to the page, and the box is
            // marked for the next.
            el.setAttribute("data-nest", "")
            e.preventDefault()
            const k =
              e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
            window.scrollBy(e.deltaX * k, e.deltaY * k)
          }
          break
        }
      }
      if (!nested || !e.deltaY) return
      hint.setAttribute("data-shown", "")
      window.clearTimeout(note)
      note = window.setTimeout(() => hint.removeAttribute("data-shown"), 1400)
    }
    root.addEventListener("pointerdown", press)
    root.addEventListener("pointerleave", leave)
    root.addEventListener("wheel", wheel, { passive: false })
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", key)
    return () => {
      window.clearTimeout(note)
      window.clearTimeout(queued)
      changes.disconnect()
      sizes.disconnect()
      seen.disconnect()
      root.removeEventListener("pointerdown", press)
      root.removeEventListener("pointerleave", leave)
      root.removeEventListener("wheel", wheel)
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", key)
      root.removeAttribute("data-nest-root")
      root.removeAttribute("data-live")
      hint.remove()
    }
  }, [root, free])
}
