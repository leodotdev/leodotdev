import { TbArrowLeft } from "react-icons/tb"
import { Link } from "@tanstack/react-router"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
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
// bounce, and the name and title spring back to the page's edge, a fifth
// past it and back (Leo, later that day: "maybe its my name and title that
// needs the spring… when returning"). The styles are `.back-box` in
// src/styles.css.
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

// The return under way: when it began and the pill's width. A page that
// shows its loading skeleton first draws its header twice within the
// spring's second (the skeleton's, then its own), and the second header
// carries on from where the first had got to. Before this the second had
// nothing to show, and the name stopped dead mid-spring.
let leaving: { at: number; width: number } | null = null

/**
 * On a page without the Back button, the pill of the page just left: it
 * starts where that one stood and closes, so the name springs back to
 * the page's left edge the way it was sprung over on the way in. It is only
 * a picture of the button (hidden from assistive technology, not focusable),
 * and is gone once the name has settled. On a first visit there is nothing
 * to show.
 */
export function BackButtonExit() {
  // How far into the return this header starts: none of it for the first
  // header of the page, or as far as the last one had got.
  const [start] = useState<number | null>(() => {
    if (shown) return 0
    if (!leaving) return null
    const since = performance.now() - leaving.at
    return since < SETTLE ? since : null
  })
  const [gone, setGone] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // Before the first paint, so the name starts where it stood. The width
  // and how far in to start go on the row the box and the name share: the
  // name, which follows the box, is what springs (src/styles.css).
  useLayoutEffect(() => {
    if (start === null) return
    const row = box.current?.parentElement
    const pill = box.current?.firstElementChild
    if (shown && pill instanceof HTMLElement) {
      leaving = { at: performance.now(), width: pill.offsetWidth + 8 }
    }
    shown = false
    if (!leaving || !row) return
    row.style.setProperty("--back-w", `${leaving.width}px`)
    row.style.setProperty("--back-at", `${-Math.round(start)}ms`)
    // It stays, out of sight, until the name has settled: taken away
    // sooner, the name would stop mid-spring.
    const clear = () => {
      row.style.removeProperty("--back-w")
      row.style.removeProperty("--back-at")
    }
    const end = window.setTimeout(
      () => {
        setGone(true)
        clear()
      },
      Math.max(0, SETTLE - (performance.now() - leaving.at))
    )
    return () => {
      window.clearTimeout(end)
      clear()
    }
  }, [start])

  useEffect(() => {
    shown = false
  }, [])

  if (start === null || gone) return null
  return (
    <div
      ref={box}
      aria-hidden
      inert
      className="back-box pointer-events-none"
      data-exit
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
