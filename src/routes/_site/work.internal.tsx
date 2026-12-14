import {
  Link,
  Outlet,
  createFileRoute,
  useRouter,
} from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { notify } from "@/components/ui/toast"
import { ChapterNav } from "@/components/work/claude/chapter-nav"
import { FigureSettings } from "@/components/work/claude/figure-settings"
import {
  CURRENT_TAB,
  NavLabel,
  NavRow,
  TAB,
} from "@/components/work/claude/nav-list"
import { TABS } from "@/components/work/internal/docs"
import { INT_THEMES, IntThemeContext } from "@/components/work/internal/theme"
import type { IntTheme } from "@/components/work/internal/theme"
import { INTRO } from "@/components/work/intro"
import { useSettledPath } from "@/components/work/settled-path"
import { cn } from "@/lib/utils"
import { wave } from "@/lib/wave"
import internalAppCss from "@/internal-app.css?url"
import { needCss } from "@/lib/need-css"

// leo.dev/work/internal: a design polish for Internal.io, a startup whose
// product lets a company build its own internal tools (Leo, 2026-12-03:
// "lets add another work project, i did for Internal.io", with its Figma
// file, `l0b1jiy6Zsn22OD4mPFp0t`, "Internal.io Q3 2021"). They reached out
// needing designs for their engineers; they already had a working product
// and needed a design polish, so he took a few days and went straight to
// high fidelity. What he was after (later that day): "as little chrome as
// possible. hoping to lessen cognitive load and rely on intuitive visual
// hierarchies and seamless continuity between views". Unlisted, like /work. Built on the docs' shell, as
// /work/stickers is: the introduction, then a bar held at the top of the
// window with the tabs (Overview, Explorations, System, Views), the app's
// two theme dots, the figures' menu, and the open tab's chapters in the
// chapter bar. The app is the file's views rebuilt as one working copy
// (src/components/work/internal/).

export const Route = createFileRoute("/_site/work/internal")({
  // This project's own stylesheet, which no other page loads.
  beforeLoad: () => needCss(internalAppCss),
  head: () => ({
    links: [{ rel: "stylesheet", href: internalAppCss }],
    meta: [
      { title: "Internal.io · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InternalWork,
})

const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Product Designer"],
  ["Client", "Internal.io"],
  // (No Timeline: "timeline doesnt need to be apart of a projects meta",
  // Leo, 2026-12-03. The introduction says it took a few days.)
  ["Year", "2021"],
]

/** The app's two theme dots, each in its own ground's color. */
function ThemeDots({
  theme,
  onPick,
}: {
  theme: IntTheme
  onPick: (t: IntTheme) => void
}) {
  return (
    <div
      className="flex items-center gap-2.5"
      role="group"
      aria-label="App theme"
    >
      {INT_THEMES.map(({ id, name, swatch }) => (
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

function InternalWork() {
  const pathname = useSettledPath()
  // The tab showing: none on the overview. Views and System have chapters
  // for the bar, and figures that wear the app's theme.
  const slug = pathname.replace(/\/$/, "").split("/")[3] as string | undefined
  const tab = TABS.find((d) => d.slug === slug)
  // (The overview's demo wears it too, so the dots show there as well:
  // Leo, 2026-12-03, "remove the light theme switcher from the internal io
  // overview, and move it to the regular subtheme switcher we use on other
  // projects, in this case we can show it on the overview tab".)
  const themed = !slug || Boolean(tab?.chapters)

  // The app's theme, for every figure on these pages: dark, the one the
  // file puts first, until a dot is pressed.
  const [theme, setTheme] = useState<IntTheme>("dark")
  const pick = (t: IntTheme) => {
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
      <div data-no-wave data-accent="internal" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className={INTRO.header}>
            <div className={INTRO.lead}>
              <h1 className={INTRO.title}>Internal.io</h1>
              <p className={INTRO.text}>
                Internal.io is a startup whose product lets a company build its
                own internal tools. They already had a working product, and
                asked for designs their engineers could build from. In a few
                days I took every view of an app to high fidelity, in dark and
                in light, with as little interface as each view could do with.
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
            <NavRow label="Internal.io" current={pathname}>
              <Link
                to="/work/internal"
                activeOptions={{ exact: true }}
                className="nav-link"
                {...TAB}
                activeProps={CURRENT_TAB}
                onClick={(e) => swap(e, "/work/internal")}
              >
                <NavLabel>Overview</NavLabel>
              </Link>
              {TABS.map((d) => (
                <Link
                  key={d.slug}
                  to="/work/internal/$doc"
                  params={{ doc: d.slug }}
                  className="nav-link"
                  {...TAB}
                  activeProps={CURRENT_TAB}
                  onClick={(e) => swap(e, `/work/internal/${d.slug}`)}
                >
                  <NavLabel>{d.title}</NavLabel>
                </Link>
              ))}
            </NavRow>
            {/* The app's theme dots, then the figures' menu where the
                tab has demo cursors (Views). */}
            {themed && (
              <div className="flex shrink-0 items-center gap-6 max-md:order-last">
                <ThemeDots theme={theme} onPick={pick} />
                {slug === "views" && (
                  <FigureSettings spacing={false} browser scale />
                )}
                {/* (The demo is always in its browser, at its own size.) */}
                {!slug && <FigureSettings spacing={false} />}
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
          <IntThemeContext value={{ theme, pick }}>
            <Outlet />
          </IntThemeContext>
        </main>
      </div>
    </>
  )
}
