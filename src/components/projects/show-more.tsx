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

/**
 * A list that starts with its first `pageSize` items and can be expanded to
 * all of them, then collapsed again. Put `sectionRef` on the section the list
 * sits in and render `<ShowMoreButton toggle={toggle} />` under the list.
 *
 * The change is carried by the site's wave over the whole section, from the
 * button, with the list at its new length on the wave's other side (Leo,
 * 2026-12-01: "maybe just our effect on that section, the other side having
 * the whole list"). That was the touch behavior already; with a mouse the
 * rows used to come and go themselves, first springing down one by one
 * (2026-11-23), then coming into focus as the list's edge passed them (an
 * hour that day; he did not like the fade and blur). With waves off, the
 * list simply changes.
 *
 * The wave plays on the sheet the section sits in (`Sheet` in
 * home-page.tsx: the section and everything after it, to the end of the
 * page), which says why it is not the section alone.
 */
export function useShowMore<T>(items: Array<T>, pageSize = PAGE_SIZE) {
  const [count, setCount] = useState(pageSize)
  const sectionRef = useRef<HTMLDivElement>(null)

  const show = (next: number, e: React.MouseEvent<HTMLElement>) => {
    // The button's own hover wave is ended first: its picture would
    // otherwise sit where the button used to be.
    stopWaves(e.currentTarget)
    const section = sectionRef.current
    const sheet = section?.closest("[data-wave-sheet]") ?? section ?? null
    void wave(sheet, () => flushSync(() => setCount(next)), {
      source: e.currentTarget,
      focus: e.nativeEvent,
    })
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
      <Button variant="pill" data-wave-manual onClick={toggle.onClick}>
        {toggle.label}
      </Button>
    </div>
  )
}
