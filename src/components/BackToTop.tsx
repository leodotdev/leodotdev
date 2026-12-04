import { useEffect, useState } from "react"
import { Link, useLocation } from "@tanstack/react-router"
import { TbArrowRight, TbArrowUp } from "react-icons/tb"
import { Button } from "@/components/ui/button"
import { POP_PILL, POP_PLACE } from "@/components/ui/pop"
import { useToastShowing } from "@/components/ui/toast"
import { useNextTab } from "@/components/work/claude/next-tab"
import { glideTo } from "@/lib/glide"
import { cn } from "@/lib/utils"

/**
 * How far down the page, in px, the button comes up: a window and a half or
 * so (Leo, 2026-11-29: "a little sooner"; it was 2000).
 */
const AFTER = 1200

/**
 * Whether something that must stay clear of the pill (`data-clear-pill`: a
 * Show more or Show less button, which sits in the middle of the page as
 * the pill does) is where the pill goes: the strip along the window's
 * bottom, 12px either side of the pill, across its middle.
 */
function crowded(wide: boolean) {
  const from = window.innerHeight - 74
  const to = window.innerHeight - 12
  const middle = window.innerWidth / 2
  for (const el of document.querySelectorAll("[data-clear-pill]")) {
    const r = el.getBoundingClientRect()
    if (
      r.bottom > from &&
      r.top < to &&
      r.right > middle - (wide ? 200 : 96) &&
      r.left < middle + (wide ? 200 : 96)
    )
      return true
  }
  return false
}

/**
 * A pill at the bottom center of the window that takes the page back to its
 * top (Leo, 2026-11-20): it comes up once the page is scrolled down about
 * 1200px, and goes again near the top. It glides there as the docs'
 * chapter links do (`glideTo`), and hands keyboard focus to the top of the
 * page, since the button itself goes away. While a toast is showing in the
 * same place, the button rises above it. It gets out of the way of a Show
 * more or Show less button passing under it (`crowded`; Leo, 2026-12-01:
 * the two "collide here at the bottom of the home"), and the home page ends
 * with room for both, the button above the pill. It stays away from
 * /work/plasmic,
 * whose stage holds the bottom of the window (the chapter bar takes
 * the page anywhere there).
 */
export function BackToTop() {
  const { pathname } = useLocation()
  const stage = /^\/work\/plasmic(\/|$)/.test(pathname)
  const [scrolled, setShown] = useState(false)
  const [blocked, setBlocked] = useState(false)
  // A work project's tab leads to the next beside it (`NextTab`); on a page
  // too short to scroll that far, the two come up near its end.
  const next = useNextTab()
  const [end, setEnd] = useState(false)
  const shown = (scrolled || (next !== null && end)) && !stage && !blocked
  const toast = useToastShowing()
  const wide = next !== null
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      setShown(window.scrollY > AFTER)
      setEnd(
        window.scrollY > 0 &&
          window.scrollY + window.innerHeight >
            document.documentElement.scrollHeight - 320
      )
      setBlocked(crowded(wide))
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    // A list opening or closing moves its button without the page
    // scrolling.
    const page = new ResizeObserver(queue)
    page.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
      page.disconnect()
    }
  }, [wide])

  return (
    // The same pill as a toast, in the same place (`POP_PLACE`, `POP_PILL`;
    // `.pop` in src/styles.css springs it up from under the window, and up
    // again out of a toast's way).
    <div className={cn(POP_PLACE, "z-30 gap-2")} inert={!shown}>
      <Button
        variant="pill"
        className={cn(POP_PILL, "gap-1.5 pl-3.5")}
        data-away={!shown || undefined}
        data-raised={toast || undefined}
        onClick={(e) => {
          const keyboard = e.detail === 0
          void glideTo(0).then(() => {
            if (!keyboard) return
            // The first thing to tab to at the top of the page.
            document
              .querySelector<HTMLElement>("#app :is(a[href], button)")
              ?.focus({ preventScroll: true })
          })
        }}
      >
        <TbArrowUp aria-hidden className="h-4 w-4" />
        Back to top
      </Button>
      {next && (
        <Button
          variant="pill"
          className={cn(POP_PILL, "gap-1.5 pr-3.5")}
          data-away={!shown || undefined}
          data-raised={toast || undefined}
          render={
            <Link
              to={next.to}
              params={next.params as never}
              hash={next.hash}
            />
          }
        >
          <span className="font-normal text-muted-foreground">Next</span>
          {next.name}
          <TbArrowRight aria-hidden className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
