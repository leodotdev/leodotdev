import { StandingNote } from "@/components/ui/toast"
import {
  Link,
  Outlet,
  createFileRoute,
  useLocation,
  useRouter,
} from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { DESIGN, PARTS } from "@/components/work/stickers/docs"
import { ChapterNav } from "@/components/work/claude/chapter-nav"
import { FigureSettings } from "@/components/work/claude/figure-settings"
import {
  CURRENT_TAB,
  NavLabel,
  NavRow,
  TAB,
} from "@/components/work/claude/nav-list"
import { wave } from "@/lib/wave"

// leo.dev/work/stickers: the Sticker Tool, the internal tool Facebook's
// teams used to manage every sticker available in Facebook and Instagram
// Stories (Leo, 2026-12-02), which he redesigned in 2019 in a rapid sprint,
// briefly dispatched to a team that had no designer (Leo,
// 2026-12-01: "add another project", with its presentation, Figma file
// `NEVhngElidxd1Nrmkapn86`, and its design file, `RaYUQM3K5IJWYwgoEvjgQX`).
// Unlisted, like /work. Built on the docs' shell, as /work/stickers is: the
// introduction, then a bar held at the top of the window with two tabs,
// Overview and Design, and the Design tab's chapters in the chapter bar.
// The overview opens with the team's research, the presentation's own slides in
// one strip where the other projects have their clips, over the engineer's
// reference and the chapters as rows; the design is the file's last round
// as one working tool, a figure to a chapter, its story told by the demo
// cursor (src/components/work/stickers/).

export const Route = createFileRoute("/_site/work/stickers")({
  head: () => ({
    meta: [
      { title: "Stories Sticker Tool · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StickersWork,
})

const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Product Designer"],
  ["Client", "Facebook"],
  ["Team", "Story Creation"],
  ["Year", "2019"],
]

function StickersWork() {
  const { pathname } = useLocation()
  // The tab showing: none on the overview. A tab of the tool has two
  // chapters for the bar, Before and After; the rounds' tab has none.
  const tab = pathname.replace(/\/$/, "").split("/")[3] as string | undefined
  const design = Boolean(tab)
  const doc = DESIGN.find((d) => d.slug === tab)
  const parts = doc && tab !== "explorations"

  // The bar's place and height, as on the docs: held at the top of the
  // window it draws a line under itself, and its height is handed down as
  // `--docs-bar`, which a chapter gone to stops under.
  const marker = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  const [barHeight, setBarHeight] = useState<number | null>(null)
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const measure = () => setBarHeight(Math.round(el.offsetHeight))
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const el = marker.current
    if (!el) return
    let frame = 0
    const measure = () => {
      frame = 0
      setStuck(el.getBoundingClientRect().top < 0.5)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [pathname])

  // A tab swaps the page under the bar, carried by the wave, as the docs'
  // tabs do; scrolled into the section, the next page starts from its top.
  const router = useRouter()
  const content = useRef<HTMLElement>(null)
  const swap = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    e.preventDefault()
    if (e.currentTarget.hasAttribute("aria-current")) return
    void wave(
      content.current,
      async () => {
        await router.navigate({ to, resetScroll: false })
        await new Promise((done) => requestAnimationFrame(done))
        const top = marker.current?.getBoundingClientRect().top ?? 0
        if (top < 0)
          window.scrollTo({ top: top + window.scrollY, behavior: "instant" })
      },
      { source: e.currentTarget, focus: e.nativeEvent }
    )
  }

  return (
    <>
      {/* For now (Leo, 2026-12-02): the projects say they are unfinished. */}
      <StandingNote title="Work in progress" />
      <Navigation className="rule-b pb-12">
        <BackButton to="/work" label="Back to work" />
      </Navigation>

      {/* `data-accent`: these pages wear the project's own accent
          (src/styles.css). */}
      <div data-no-wave data-accent="stickers" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className="flex flex-col gap-6 px-6 py-12 md:px-12">
            <div className="flex flex-col gap-3">
              <h1 className="text-headline font-semibold text-balance">
                Stories Sticker Tool
              </h1>
              <p className="max-w-cols-9 text-pretty text-muted-foreground">
                The internal tool behind the stickers in Facebook and Instagram
                Stories: how internal teams managed every sticker available to
                the people using them, from its upload and targeting to its
                place in the tray. The old tool took six steps and four manual
                refreshes to deploy one sticker. The Story Creation team had no
                designer of its own, so I was briefly dispatched to them for a
                rapid design sprint: starting from their UX research into the
                tool in use, and ending at a catalog that shows the tray exactly
                as people will see it.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
              {FACTS.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </header>
        </div>

        <main
          ref={content}
          className="bleed bg-background pb-12 [--bleed-pad:24px] [--docs-bar:240px] md:[--bleed-pad:48px] md:[--docs-bar:196px]"
          style={
            barHeight === null
              ? undefined
              : ({ "--docs-bar": `${barHeight}px` } as React.CSSProperties)
          }
        >
          <div ref={marker} />
          <div
            ref={bar}
            data-docs-bar
            data-stuck={stuck || undefined}
            className="sticky top-0 z-20 bleed grid gap-x-6 gap-y-6 border-b border-transparent bg-background py-12 data-[stuck]:border-border md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          >
            <NavRow label="Stories Sticker Tool" current={pathname}>
              <Link
                to="/work/stickers"
                activeOptions={{ exact: true }}
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/stickers")}
              >
                <NavLabel>Overview</NavLabel>
              </Link>
              {/* The tool's parts, a tab each (Leo, 2026-12-02: "instead
                  of design as the 2nd tab… it should be the sections"),
                  after the rounds before the last, Explorations. */}
              {DESIGN.map((d) => (
                <Link
                  key={d.slug}
                  to="/work/stickers/$doc"
                  params={{ doc: d.slug }}
                  className="nav-link"
                  {...TAB}
                  activeProps={CURRENT_TAB}
                  onClick={(e) => swap(e, `/work/stickers/${d.slug}`)}
                >
                  <NavLabel>{d.title}</NavLabel>
                </Link>
              ))}
            </NavRow>
            {/* The figures' settings, where the other projects have them
                after their theme dots: the annotations and the demo
                cursors (the spacing view does not cover the tool). */}
            {design && (
              <div className="flex shrink-0 items-center max-md:order-last">
                <FigureSettings spacing={false} browser scale />
              </div>
            )}
            {/* A tab's two chapters, Before and After. The overview, like
                the other projects', has none, nor has the rounds' tab. */}
            {doc && parts && (
              <ChapterNav
                key={doc.slug}
                group={{ slug: doc.slug, name: doc.title, docs: PARTS }}
                className="max-md:order-last md:col-span-2"
              />
            )}
          </div>
          <Outlet />
        </main>
      </div>
    </>
  )
}
