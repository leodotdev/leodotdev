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
import type { GsTheme } from "@/components/work/goldsky/app"
import { TABS } from "@/components/work/goldsky/docs"
import { GS_THEMES, GsThemeContext } from "@/components/work/goldsky/theme"
import { INTRO } from "@/components/work/intro"
import { useSettledPath } from "@/components/work/settled-path"
import { notify } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { wave } from "@/lib/wave"

// leo.dev/work/goldsky: the Goldsky Explorer, a design exercise Leo did
// for Goldsky in March 2024 (Leo, 2026-12-03: "after which add another
// project", with its Figma file, `2KjybjwaR8j4HttUiRl5Ct`, "Goldsky", and a
// PDF of his FigJam board). A public search and explorer for Goldsky's
// blockchain data on its website: Explore, whose field is focused as it
// opens, and an address's page. What the pages say of his part is what his
// own README in the file says (its page "ReadMe"), written afresh: built
// that night and not yet read by him. Unlisted, like /work. On the docs'
// shell, as /work/internal is: the introduction, then a bar held at the top
// of the window with the tabs (Overview, Views; his research is on the
// overview, in a strip that scrolls sideways), the app's two
// theme dots, the figures' menu, and the Views tab's chapters in the
// chapter bar. The explorer is rebuilt from the file as one working copy
// (src/components/work/goldsky/).

export const Route = createFileRoute("/_site/work/goldsky")({
  head: () => ({
    meta: [
      { title: "Goldsky Explorer · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GoldskyWork,
})

const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Product Designer"],
  // (His README thanks "the Goldsky team" for their time: a hiring
  // exercise, as Amo's was. Mine to confirm.)
  [
    "Hiring team",
    <a
      key="goldsky"
      className="underline decoration-dotted hover:text-tint hover:decoration-solid"
      href="https://goldsky.com/"
      target="_blank"
    >
      Goldsky
    </a>,
  ],
  ["Type", "Design Exercise"],
  // (The README's date.)
  ["Year", "2024"],
]

/** The app's two theme dots, each in its own ground's color. */
function ThemeDots({
  theme,
  onPick,
}: {
  theme: GsTheme
  onPick: (t: GsTheme) => void
}) {
  return (
    <div
      className="flex items-center gap-2.5"
      role="group"
      aria-label="App theme"
    >
      {GS_THEMES.map(({ id, name, swatch }) => (
        <button
          key={id}
          type="button"
          aria-label={`${name} app`}
          aria-pressed={theme === id}
          title={name}
          onClick={() => onPick(id)}
          className={cn(
            "h-5 w-5 rounded-full outline outline-1 -outline-offset-1 outline-[color:var(--color-border)] [corner-shape:round]",
            theme === id && "outline-2 outline-offset-1 outline-tint"
          )}
          style={{ background: swatch }}
        />
      ))}
    </div>
  )
}

function GoldskyWork() {
  const pathname = useSettledPath()
  const slug = pathname.replace(/\/$/, "").split("/")[3] as string | undefined
  const tab = TABS.find((d) => d.slug === slug)
  // The app's theme dots show where there are figures: the overview's demo
  // and the Views tab.
  const themed = !slug || Boolean(tab?.chapters)
  const [theme, setTheme] = useState<GsTheme>("light")
  const pick = (t: GsTheme) => {
    if (t === theme) return
    setTheme(t)
    notify(`App switched to ${t === "dark" ? "Dark" : "Light"}`)
  }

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
      <div data-no-wave data-accent="goldsky" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className={INTRO.header}>
            <div className={INTRO.lead}>
              <h1 className={INTRO.title}>Goldsky Explorer</h1>
              <p className={INTRO.text}>
                Goldsky gives developers live blockchain data. Asked to design a
                way to search it, I took the idea out of the logged-in app and
                onto the public site: an explorer anyone can use, linked first
                in the navigation. Its field is ready to type in as the page
                opens, and an address’s page is ordered to be scanned. A design
                exercise of about five hours, in light and in dark.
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
            <NavRow label="Goldsky Explorer" current={pathname}>
              <Link
                to="/work/goldsky"
                activeOptions={{ exact: true }}
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/goldsky")}
              >
                <NavLabel>Overview</NavLabel>
              </Link>
              {TABS.map((d) => (
                <Link
                  key={d.slug}
                  to="/work/goldsky/$doc"
                  params={{ doc: d.slug }}
                  className="nav-link"
                  {...TAB}
                  activeProps={CURRENT_TAB}
                  onClick={(e) => swap(e, `/work/goldsky/${d.slug}`)}
                >
                  <NavLabel>{d.title}</NavLabel>
                </Link>
              ))}
            </NavRow>
            {/* The app's theme dots and the figures' menu, where there are
                figures. */}
            {themed && (
              <div className="flex shrink-0 items-center gap-6 max-md:order-last">
                <ThemeDots theme={theme} onPick={pick} />
                {tab ? (
                  <FigureSettings spacing={false} browser scale />
                ) : (
                  <FigureSettings spacing={false} />
                )}
              </div>
            )}
            {tab?.chapters && (
              <ChapterNav
                key={tab.slug}
                group={{ slug: tab.slug, name: tab.title, docs: tab.chapters }}
                className="max-md:order-last md:col-span-2"
              />
            )}
          </div>
          <GsThemeContext value={theme}>
            <Outlet />
          </GsThemeContext>
        </main>
      </div>
    </>
  )
}
