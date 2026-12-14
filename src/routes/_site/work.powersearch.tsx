import {
  Link,
  Outlet,
  createFileRoute,
  useRouter,
} from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { ChapterNav } from "@/components/work/claude/chapter-nav"
import { FigureSettings } from "@/components/work/claude/figure-settings"
import {
  CURRENT_TAB,
  NavLabel,
  NavRow,
  TAB,
} from "@/components/work/claude/nav-list"
import { INTRO } from "@/components/work/intro"
import { TABS } from "@/components/work/powersearch/docs"
import { useSettledPath } from "@/components/work/settled-path"
import { wave } from "@/lib/wave"
import powersearchCss from "@/powersearch.css?url"
import { needCss } from "@/lib/need-css"

// leo.dev/work/powersearch: PowerSearch, a search field for Facebook's
// internal tools that turns what is typed into tokens, a person, a tag, or
// a field with its values, with a typeahead in four columns (Leo,
// 2026-12-03: "lets add another work project", with its Figma file,
// `XjczIDoqy5kjW8I6vooJA3`, "PowerSearch"). Built that night from the file
// alone. His part, as he put it the next day: one of a team of internal
// designers drawn from across the company and across functions (Leo,
// 2026-12-04), "i worked equally amongst the team". So the pages say the
// work was the team's, shared evenly, and no note claims a part of it. Unlisted, like /work. On the docs'
// shell, as /work/internal is: the introduction, then a bar held at the top
// of the window with the tabs (Overview, Typeahead), the figures' menu, and
// the open tab's chapters in the chapter bar. The search is rebuilt from the
// file's spec frames as one working copy (src/components/work/powersearch/).

export const Route = createFileRoute("/_site/work/powersearch")({
  // This project's own stylesheet, which no other page loads.
  beforeLoad: () => needCss(powersearchCss),
  head: () => ({
    links: [{ rel: "stylesheet", href: powersearchCss }],
    meta: [
      { title: "PowerSearch · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PowerSearchWork,
})

const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Product Designer"],
  ["Company", "Facebook"],
  ["Team", "Internal Designers"],
  // (His years there, from the résumé: the file does not date the work.)
  ["Years", "2018–'20"],
]

function PowerSearchWork() {
  const pathname = useSettledPath()
  const slug = pathname.replace(/\/$/, "").split("/")[3] as string | undefined
  const tab = TABS.find((d) => d.slug === slug)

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
      <div data-no-wave data-accent="powersearch" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className={INTRO.header}>
            <div className={INTRO.lead}>
              <h1 className={INTRO.title}>PowerSearch</h1>
              <p className={INTRO.text}>
                A search field for Facebook’s internal tools that understands
                what it is asked. Type a name, a tag, or a field, and a
                typeahead offers matches in four columns as you go. What you
                choose becomes a token in the field, like “Owner is Catherine
                the Great”, and the search runs as each one closes. I designed
                it with a team of Facebook’s internal designers, drawn from
                across the company and its disciplines, the work shared evenly
                among us.
              </p>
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
          className="bleed bg-background pb-12 [--bleed-pad:36px] [--docs-bar:240px] md:[--bleed-pad:48px] md:[--docs-bar:196px]"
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
            <NavRow label="PowerSearch" current={pathname}>
              <Link
                to="/work/powersearch"
                activeOptions={{ exact: true }}
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/powersearch")}
              >
                <NavLabel>Overview</NavLabel>
              </Link>
              {TABS.map((d) => (
                <Link
                  key={d.slug}
                  to="/work/powersearch/$doc"
                  params={{ doc: d.slug }}
                  className="nav-link"
                  {...TAB}
                  activeProps={CURRENT_TAB}
                  onClick={(e) => swap(e, `/work/powersearch/${d.slug}`)}
                >
                  <NavLabel>{d.title}</NavLabel>
                </Link>
              ))}
            </NavRow>
            {/* The figures' menu: the demo cursors, and on a tab of figures
                the browser's bar and their size. */}
            <div className="flex shrink-0 items-center gap-6 max-md:order-last">
              {tab ? (
                <FigureSettings spacing={false} browser scale />
              ) : (
                <FigureSettings spacing={false} />
              )}
            </div>
            {tab?.chapters && (
              <ChapterNav
                key={tab.slug}
                group={{ slug: tab.slug, name: tab.title, docs: tab.chapters }}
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
