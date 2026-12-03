import {
  Link,
  Outlet,
  createFileRoute,
  useRouter,
} from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { BackButton } from "@/components/BackButton"
import { cn } from "@/lib/utils"
import { INTRO } from "@/components/work/intro"
import { useSettledPath } from "@/components/work/settled-path"
import { Navigation } from "@/components/Navigation"
import { DESIGN } from "@/components/work/amo/docs"
import { ChapterNav } from "@/components/work/claude/chapter-nav"
import { FigureSettings } from "@/components/work/claude/figure-settings"
import {
  CURRENT_TAB,
  NavLabel,
  NavRow,
  TAB,
} from "@/components/work/claude/nav-list"
import { wave } from "@/lib/wave"

// leo.dev/work/amo: "what if Apple made the Contacts app better, more
// powerful", the app to keep up with people in place of the social networks:
// a weekend design exercise Leo did for Amo as part of their hiring, not
// as a client (he had it as one day and a client until 2026-12-03) (Leo, 2026-11-23;
// Figma file amo-2023 and its FigJam board). Amo is who it was for, not the
// app's name: the app is iOS's Contacts. Unlisted, like /work. Built on the
// docs' shell
// (/work/claude): the introduction, then a bar held at the top of the window
// with two tabs, Overview and Design, and the Design tab's chapters in the
// chapter bar under them. The overview opens with the research, the board's
// pieces redrawn in one strip where the other projects have their clips,
// over the chapters as rows; the design is the file's ten screens as working
// phones, their stories told by the demo cursor in Leo's own notes
// (src/components/work/amo/).

export const Route = createFileRoute("/_site/work/amo")({
  head: () => ({
    meta: [
      { title: "iOS Contacts, Reimagined · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AmoWork,
})

// The same facts as the other projects give, less a team: there was none.
const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Product Designer"],
  // Not a client: the team he was interviewing with (Leo, 2026-12-03).
  [
    "Hiring team",
    <a
      key="amo"
      className="underline decoration-dotted hover:text-tint hover:decoration-solid"
      href="https://amo.co/"
      target="_blank"
    >
      Amo
    </a>,
  ],
  ["Type", "Design Exercise"],
  ["Year", "2023"],
]

function AmoWork() {
  const pathname = useSettledPath()
  const design = pathname.replace(/\/$/, "").split("/")[3] === "design"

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
      <Navigation className="rule-b pb-12">
        <BackButton to="/work" label="Back to work" />
      </Navigation>

      {/* `data-accent`: these pages wear the project's own accent
          (src/styles.css). */}
      <div data-no-wave data-accent="amo" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className={INTRO.header}>
            <div className={INTRO.lead}>
              <h1 className={INTRO.title}>iOS Contacts, Reimagined</h1>
              {/* Two paragraphs in the paragraph's place (Leo, 2026-12-03:
                  "put this in its own p"). */}
              <div className={cn(INTRO.text, "flex flex-col gap-3")}>
                <p>
                  What if Apple made the Contacts app better and more powerful:
                  the one place to keep up with people, in place of Facebook,
                  Instagram, and LinkedIn? A weekend design exercise for Amo as
                  part of their hiring process.
                </p>
                <p>
                  It starts from notes on the app as it is today, and ends in
                  ten screens that follow one rule: make it the new native iOS
                  Contacts app.
                </p>
              </div>
            </div>
            <dl className={INTRO.facts}>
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
            <NavRow label="iOS Contacts, Reimagined" current={pathname}>
              <Link
                to="/work/amo"
                activeOptions={{ exact: true }}
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/amo")}
              >
                <NavLabel>Overview</NavLabel>
              </Link>
              <Link
                to="/work/amo/design"
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/amo/design")}
              >
                <NavLabel>Design</NavLabel>
              </Link>
            </NavRow>
            {/* The figures' settings, where the other projects have them
                after their theme dots: the annotations and the demo
                cursors (the spacing view does not cover the phones). */}
            {design && (
              <div className="flex shrink-0 items-center max-md:order-last">
                <FigureSettings spacing={false} />
              </div>
            )}
            {/* The overview, like the other projects', has no chapters. */}
            {design && (
              <ChapterNav
                group={{ slug: "design", name: "Design", docs: DESIGN }}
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
