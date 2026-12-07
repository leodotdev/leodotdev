import { useEffect, useRef, useState } from "react"
import { glideTo } from "@/lib/glide"
import { stopWaves } from "@/lib/wave"
import { cn } from "@/lib/utils"

/**
 * The chapters of a group's page, as a bar under the tabs (Leo, 2026-11-20:
 * the "Chapter bar" of the layouts he was shown, after a minimap down the
 * window's right edge that sat too far from the page). Since 2026-12-04 it
 * is a mini button group (Leo: "a smaller paper mono button group… the bg
 * color is what progresses with scroll, hoverin can have our wave effect
 * like a button group… maybe clipping mask effect for progress
 * scrolling"; then "i dont think we'll need these 01 / 04 numbers"): the
 * tabs' pills, small and joined, each holding its chapter's title in mono,
 * centered on one row that runs past the bar's ends where it must, and
 * that, where it is wider than the window, slides as the page scrolls so
 * the chapter being read stays in the middle (2026-12-07). Until then
 * each chapter was a segment as long as the chapter, as on a video's
 * progress bar, with the chapter being read named under the bar, "01 /
 * 04" and its title. The fill is the progress: a chapter read is filled,
 * the one being read is filled as far as the page has scrolled through it,
 * and what is to come is the plain pill. The fill is a layer over the pill
 * with the title again in the fill's own colors, clipped to how far it has
 * come (`--fill`), so the title turns over just where the fill reaches it.
 * A pill glides the page to its chapter, and takes the hover wave as the
 * tabs do. The styles are `.chapter-*` in src/styles.css.
 */
export function ChapterNav(props: React.ComponentProps<typeof Chapters>) {
  // A bar of its own for each group, so one tab's chapter being read is
  // never drawn on the next tab's pills.
  return <Chapters key={props.group.slug} {...props} />
}

function Chapters({
  group,
  className,
}: {
  /** A group of a system's docs: its chapters, by slug and title. */
  group: {
    slug: string
    name: string
    docs: ReadonlyArray<{ slug: string; title: string }>
  }
  className?: string
}) {
  // The chapter being read: the last one whose top has passed a line a little
  // below the bar, or the last chapter once the page is at its end (a short
  // one never gets that high). Measured once a frame while scrolling.
  const [reading, setReading] = useState<string | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLElement>(null)
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      let found: string | null = null
      const page = document.documentElement
      const atEnd = window.innerHeight + window.scrollY >= page.scrollHeight - 2
      const bar = document.querySelector("[data-docs-bar]")
      const line = (bar?.getBoundingClientRect().height ?? 81) + 81
      const chapters = Array.from(
        document.querySelectorAll("article[data-chapter]")
      )
      let at = -1
      for (const [i, el] of chapters.entries()) {
        if (!atEnd && el.getBoundingClientRect().top > line) break
        found = el.id
        at = i
      }
      setReading(found)
      // How far through that chapter the page is (Leo, 2026-11-22: the bar
      // shows the scroll position too): from its top to the next one's,
      // against the same line. Written straight to the bar, not through
      // React, since it changes on every frame of a scroll.
      let through = 0
      if (atEnd) through = 1
      else if (at >= 0) {
        const box = chapters[at].getBoundingClientRect()
        const end = chapters.at(at + 1)?.getBoundingClientRect().top
        const length = (end ?? box.bottom) - box.top
        through = length > 0 ? (line - box.top) / length : 0
      }
      // Each pill's fill, written in the same frame: the chapters before
      // it full, the one being read as far as the page is through it, at
      // least a little, and those after empty. (Through a variable on the
      // bar, with which pill was current left to React's next render, the
      // pill just passed showed the next one's fill for a frame, nearly
      // none, and flashed empty: Leo, 2026-12-04, "the subsub nav items
      // flash when they fill up".)
      const part = Math.min(1, Math.max(0.04, through))
      const pills = Array.from(
        track.current?.querySelectorAll<HTMLElement>(".chapter-seg") ?? []
      )
      pills.forEach((pill, i) =>
        pill.style.setProperty(
          "--fill",
          String(i < at ? 1 : i === at ? part : 0)
        )
      )
      // The row follows the page (Leo, 2026-12-07, of five directions he
      // was shown: "lets try B"): where the pills are wider than the
      // window, the row is moved so the place the page has reached, the
      // edge of the fill in the pill being read, is in the middle of the
      // window, in the same frame as the fill. It is the row's own
      // sideways scroll that is set, so it stops with its first pill at
      // the row's start and its last at its end, with no empty stretch
      // either side, and a visitor can still scroll it by hand to look
      // along it: the next scroll of the page brings it back. A row that
      // fits is centered and never moves.
      const el = row.current
      if (el && el.scrollWidth > el.clientWidth + 1) {
        const pill = at >= 0 ? pills.at(at) : undefined
        let to = 0
        if (pill) {
          const left =
            pill.getBoundingClientRect().left -
            el.getBoundingClientRect().left +
            el.scrollLeft
          to = left + pill.offsetWidth * part - el.clientWidth / 2
        }
        // (Whole pixels, so the titles rest sharp.)
        to = Math.round(
          Math.min(Math.max(0, to), el.scrollWidth - el.clientWidth)
        )
        if (Math.abs(el.scrollLeft - to) >= 1) {
          // A pill's hover wave shows a picture of it where it was.
          stopWaves(el)
          el.scrollLeft = to
        }
      }
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }
    queue()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [group.slug])

  // A segment glides the page to its chapter: quickly, but so the way there
  // shows. The address gets the chapter's hash once it has arrived (set
  // first, the router would jump there at once). A click with a modifier key
  // keeps its browser meaning.
  const visit = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    const chapter = document.getElementById(slug)
    if (!chapter) return
    e.preventDefault()
    // The pill's hover wave ends first: its picture lies in the page and
    // would scroll away with it while the bar stays, leaving the pill
    // hidden under nothing (Leo, 2026-12-04: "when i click a subsubnav
    // item it looks to disappear").
    stopWaves(e.currentTarget)
    const margin = parseFloat(getComputedStyle(chapter).scrollMarginTop) || 0
    const top = chapter.getBoundingClientRect().top + window.scrollY - margin
    void glideTo(top).then(() =>
      window.history.replaceState(window.history.state, "", `#${slug}`)
    )
  }

  const index = Math.max(
    0,
    group.docs.findIndex((doc) => doc.slug === reading)
  )

  return (
    <div
      ref={track}
      className={cn("chapter-bar", className)}
      // (The hover wave comes back on each pill: `data-wave`.)
      data-no-wave
    >
      {/* Centered on one row, running past the bar's ends where the pills
          are wider than it (Leo, 2026-12-04: "the subsubnav can be
          centered and not clip with fade and chevron", then "dont wrap…
          it can just overflow visible"; it was one row that scrolled
          sideways, with an arrow over a faded end). A row wider than the
          window follows the page (`measure`, above). */}
      <nav
        ref={row}
        aria-label={`${group.name} chapters`}
        className="chapter-row"
      >
        {group.docs.map((doc, i) => (
          <a
            key={doc.slug}
            href={`#${doc.slug}`}
            className="chapter-seg"
            aria-current={i === index ? "location" : undefined}
            // The hover wave, as the tabs have it (the bar is in the docs'
            // no-wave area); its click is the glide, not a wave.
            data-wave=""
            data-wave-manual=""
            onClick={(e) => visit(e, doc.slug)}
          >
            {doc.title}
            <span aria-hidden className="chapter-fill">
              {doc.title}
            </span>
          </a>
        ))}
      </nav>
    </div>
  )
}
