import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ui/button"
import { stopWaves, wave } from "@/lib/wave"

type Toggle = {
  label: string
  onClick: (e: React.MouseEvent<HTMLElement>) => void
}

/**
 * How many rows each of the home page's sections starts with (Leo,
 * 2026-11-23: "for each section, show 3 listitems then show more").
 */
export const PAGE_SIZE = 3

/** The styles `resize` holds a section with until its wave swaps the list. */
const HELD = [
  "height",
  "display",
  "flex-direction",
  "justify-content",
  "overflow",
]

/**
 * A home section as one sheet for the Show more wave: the page's
 * background, as wide as the window (`bleed`), and from the line above the
 * section to the line below (`-my-12 py-12` takes in the 48px either side).
 * A box with no background of its own is loose content to the wave, which
 * then plays on each thing inside it (Leo, 2026-12-01: "should be on the
 * section, like tabs, not on each element in the section").
 */
export const SHEET = "bleed -my-12 bg-background py-12"

/**
 * A list that starts with its first `pageSize` items and can be expanded to
 * all of them, then collapsed again. Put `sectionRef` and `SHEET` on the
 * section the list sits in and render `<ShowMoreButton toggle={toggle} />`
 * under the list.
 *
 * The change is carried by the site's wave over that section and nothing
 * else, from the button, with the list at its new length on the wave's
 * other side (Leo, 2026-12-01: "maybe just our effect on that section, the
 * other side having the whole list"; 2026-12-02: "should only be in that
 * section, like tabs wave effect").
 *
 * The section is resized first, and the wave then plays in a box that is
 * the same size before and after (Leo, 2026-12-02: "resize the section,
 * _then_ do wave effect"). A wave on a box that changes its size as the
 * wave's own change was cut off at the size the box had ("almost there,
 * the effect gets clipped"), and for a day the wave took in more to get
 * round that: the section with everything after it for Show more, and the
 * whole page for Show less. So at the press the section takes its new
 * height with the old list still in it (`resize`), the sections after it
 * moving at once with no wave of their own, and the wave swaps the list.
 *
 * With a mouse the rows used to come and go themselves, first springing
 * down one by one (2026-11-23), then coming into focus as the list's edge
 * passed them (an hour on 2026-12-01; he did not like the fade and blur).
 * With waves off, the list simply changes.
 */
export function useShowMore<T>(items: Array<T>, pageSize = PAGE_SIZE) {
  const [count, setCount] = useState(pageSize)
  const sectionRef = useRef<HTMLDivElement>(null)

  const show = (next: number, e: React.MouseEvent<HTMLElement>) => {
    const button = e.currentTarget
    const section = sectionRef.current
    // The button's own hover wave is ended first: its picture would
    // otherwise sit where the button used to be.
    stopWaves(button)
    if (section) resize(section, button, next)
    void wave(
      section,
      () => {
        flushSync(() => setCount(next))
        for (const k of HELD) section?.style.removeProperty(k)
      },
      // From where the button was pressed: growing, the button itself has
      // gone to the foot of the longer list by the time the wave starts.
      { source: button, focus: e.nativeEvent }
    )
  }

  /**
   * Gives the section the height it will have with `next` rows while it
   * still shows the rows it has. Growing, the old list keeps its place and
   * the room for the new rows opens under it. Shrinking, the box closes on
   * the foot of the old list (its last rows and the button), and the page
   * is scrolled back by what it lost, so the button stays where it was
   * pressed, with everything under it: left alone, the window was past the
   * end of a page that had lost that much (Leo, 2026-12-01: "clipping on
   * the way up too").
   */
  const resize = (section: HTMLElement, button: HTMLElement, next: number) => {
    // Where the button is, read before anything changes: WebKit pulls the
    // window back the moment a page loses height under it, even for the
    // trial below.
    const top = button.getBoundingClientRect().top
    // The new height is read off the list drawn at its new length and put
    // straight back, all before the browser paints.
    flushSync(() => setCount(next))
    const height = section.offsetHeight
    flushSync(() => setCount(count))
    const s = section.style
    s.setProperty("height", `${height}px`)
    if (next < count) {
      s.setProperty("display", "flex")
      s.setProperty("flex-direction", "column")
      s.setProperty("justify-content", "flex-end")
      s.setProperty("overflow", "clip")
    }
    // Where to scroll to, not how far, so a window the browser has
    // already pulled back is not moved twice.
    const at = button.getBoundingClientRect().top + window.scrollY
    if (Math.abs(at - top - window.scrollY) >= 1)
      window.scrollTo({ top: at - top, behavior: "instant" })
  }

  const hasMore = count < items.length
  const toggle: Toggle | null = hasMore
    ? { label: "Show more", onClick: (e) => show(items.length, e) }
    : count > pageSize
      ? { label: "Show less", onClick: (e) => show(pageSize, e) }
      : null

  return { sectionRef, visible: items.slice(0, count), toggle }
}

/** The button under an expandable list; nothing when the list fits its page. */
export function ShowMoreButton({ toggle }: { toggle: Toggle | null }) {
  if (!toggle) return null
  return (
    <div className="flex justify-center px-6 pt-8 md:px-12">
      {/* `data-clear-pill`: the back-to-top pill, which sits in the middle
          of the window's bottom as this does of the page, keeps out of its
          way (BackToTop). */}
      <Button
        variant="pill"
        data-wave-manual
        data-clear-pill
        onClick={toggle.onClick}
      >
        {toggle.label}
      </Button>
    </div>
  )
}
