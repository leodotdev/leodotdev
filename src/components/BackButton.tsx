import { TbArrowLeft } from "react-icons/tb"
import { Link } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { useHydrating } from "@/lib/hydrating"
import { arriving, inPageWave } from "@/lib/wave"

// Whether the page on screen has the Back button. It outlives the page: the
// next one reads it to know there is a pill to see off (BackButtonExit).
let shown = false

// On a page arriving in a wave over the whole page (a work row's click:
// `open` in src/components/projects/recent-work.tsx) the pill is in place
// from the first frame (`inPageWave`). A pill that slid in after the wave's
// picture was taken was missing from it: the name stood at the page's left
// edge for the length of the wave, then jumped over when the page itself
// came back (Leo, 2026-11-28: "everything is wrongly left aligned, but then
// snaps into the right place").

// The pill comes and goes as a toast does, on the same spring (Leo,
// 2026-12-01: "bring the spring of toasts"; until then it eased in over
// 0.7s). Its box opens from nothing to the pill's width, pushing the name
// over a fifth too far and back, and the pill rides in with the name,
// fading in quickly and growing from nine tenths of its size. Nothing is
// clipped: he did not like the pill cut off at the box's edge, which an
// hour's version without the fade had. It leaves the quick way, with no
// bounce. The styles are `.back-box` in src/styles.css.
//
// A width can only be sprung between two lengths, so the open box is given
// the pill's measured width (`--back-w`) for as long as it is moving, and
// is its own width again once it has settled (the pill is narrower on a
// phone, and the window can change).
const SETTLE = 1100

/** Gives the box the pill's width to move to or from; returns how to drop it. */
function hold(box: HTMLElement | null) {
  const pill = box?.firstElementChild
  if (!box || !(pill instanceof HTMLElement)) return () => {}
  box.style.setProperty("--back-w", `${pill.offsetWidth + 8}px`)
  return () => box.style.removeProperty("--back-w")
}

/**
 * The pill to the left of the name on a page under the home page; goes home
 * by default. It springs in, moving the name over (on a page arriving in a
 * wave it is simply there: `inPageWave`). On a phone it is the same
 * pill without its label (a 40px circle), so the name and title, Contact and
 * the switchers still fit on one line; the label is then its accessible name.
 */
export function BackButton({
  to = "/",
  label = "Back to home",
}: {
  to?: "/" | "/work"
  label?: string
}) {
  // Taking over the server's HTML, the pill is as the server drew it, shut.
  const hydrating = useHydrating()
  const [isVisible, setIsVisible] = useState(() => !hydrating && inPageWave())

  useEffect(() => {
    shown = true
  }, [])

  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Check sessionStorage for navigation context
    const navigationSource = sessionStorage.getItem("navigation-source")
    const isFromProjectPage = navigationSource === "project-page"

    // Clear the flag
    sessionStorage.removeItem("navigation-source")

    // The first page of a visit is carried in by a wave too (`arrive`): the
    // pill is in place under it, as on a page arriving from a work row. A
    // rule in src/styles.css holds it open meanwhile (`data-back-pill`),
    // since this may run after that wave has pictured the page.
    if (isFromProjectPage || arriving()) {
      // Show immediately without animation
      setIsVisible(true)
      return
    }
    // Spring in after a moment.
    const drop = hold(box.current)
    const timer = setTimeout(() => setIsVisible(true), 100)
    const settled = setTimeout(drop, 100 + SETTLE)
    return () => {
      clearTimeout(timer)
      clearTimeout(settled)
      drop()
    }
  }, [])

  return (
    // While the box is closed it also gives back the gap that follows it,
    // so the name starts on the page's left edge and moves over as the
    // pill arrives.
    <div
      ref={box}
      data-back-pill
      className="back-box"
      data-closed={!isVisible || undefined}
    >
      <Button
        variant="pill"
        className="shrink-0 max-md:w-10 max-md:px-0"
        render={
          <Link
            to={to}
            aria-label={label}
            onClick={() => {
              // Set flag when navigating back to projects
              sessionStorage.setItem("navigation-source", "back-button")
            }}
          />
        }
      >
        <TbArrowLeft className="h-4 w-4 text-muted-foreground md:mr-1 md:-ml-1" />
        <span className="max-md:hidden">Back</span>
      </Button>
    </div>
  )
}

/**
 * On a page without the Back button, the pill of the page just left: it
 * starts where that one stood and closes, so the name travels back to
 * the page's left edge the way it was moved over on the way in. It is only
 * a picture of the button (hidden from assistive technology, not focusable),
 * and is gone once it has closed. On a first visit there is nothing to show.
 */
export function BackButtonExit() {
  const [stage, setStage] = useState<"open" | "closing" | "gone">(() =>
    shown ? "open" : "gone"
  )
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    shown = false
    if (stage !== "open") return
    // The width it closes from, then a moment open, so the closing has
    // something to move from.
    hold(box.current)
    const start = window.setTimeout(() => setStage("closing"), 30)
    const end = window.setTimeout(() => setStage("gone"), 330)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
    }
    // Runs once, for the page it mounted on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (stage === "gone") return null
  return (
    <div
      ref={box}
      aria-hidden
      inert
      className="back-box pointer-events-none"
      data-exit
      data-closed={stage !== "open" || undefined}
    >
      <Button
        variant="pill"
        tabIndex={-1}
        className="shrink-0 max-md:w-10 max-md:px-0"
      >
        <TbArrowLeft className="h-4 w-4 text-muted-foreground md:mr-1 md:-ml-1" />
        <span className="max-md:hidden">Back</span>
      </Button>
    </div>
  )
}

/**
 * The Back button standing still, for a page's loading skeleton: the pill
 * in its place with nothing to press and no arrival of its own, so the
 * header is laid out as the page's will be (the page's own button comes in
 * after it).
 */
export function BackButtonStill() {
  return (
    <div aria-hidden inert className="back-box pointer-events-none">
      <Button
        variant="pill"
        tabIndex={-1}
        className="shrink-0 max-md:w-10 max-md:px-0"
      >
        <TbArrowLeft className="h-4 w-4 text-muted-foreground md:mr-1 md:-ml-1" />
        <span className="max-md:hidden">Back</span>
      </Button>
    </div>
  )
}
