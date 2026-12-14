import { useEffect, useRef, useState } from "react"
import { SpringLists } from "@/components/projects/show-more"
import { ANTHROPIC } from "@/components/stage/anthropic"
import { Side } from "@/components/stage/side"
import { Stage } from "@/components/stage/stage"
import type { StageProject } from "@/components/stage/types"
import type { getHomePage } from "@/server/content"

type PageData = Awaited<ReturnType<typeof getHomePage>>

// The Stage page (Leo, 2026-12-09, from a sketch): the home page's lists
// in a column at the left, and at the right the Stage, which plays the
// picked work as a timeline of segments with its writing underneath. It is
// leo.dev/work since that evening ("make /stage the new /work entirely"),
// and /stage, where it was built, still shows it.

// The works the Stage can play, in the Recent Work list's order. The
// first is part of the page; the others are fetched once the page is idle,
// or when one is picked before that: together they were about 150 KB of
// script that every visit downloaded before anything could be pressed.
const FIRST = ANTHROPIC
const LATER: Record<string, () => Promise<StageProject>> = {
  "/work/claude": () =>
    import("@/components/stage/claude").then((m) => m.CLAUDE),
  "/work/stickers": () =>
    import("@/components/stage/stickers").then((m) => m.STICKERS),
}
const STAGED = [FIRST.to, ...Object.keys(LATER)]
const fetched = new Map<string, Promise<StageProject>>()
const fetchProject = (to: string) => {
  let got = fetched.get(to)
  if (!got) {
    got = LATER[to]()
    fetched.set(to, got)
    // (A fetch that failed is tried again on the next press.)
    got.catch(() => fetched.delete(to))
  }
  return got
}

export function StagePage({ experiences, references }: PageData) {
  // The most recent work the Stage can play is picked to start with.
  // The row picked fills at once; the Stage changes when its project is
  // here, which it nearly always is already.
  const [current, setCurrent] = useState(FIRST.to)
  const [project, setProject] = useState(FIRST)
  const wanted = useRef(current)
  const pick = (to: string) => {
    wanted.current = to
    setCurrent(to)
    if (to === FIRST.to) return setProject(FIRST)
    fetchProject(to).then(
      (next) => {
        if (wanted.current === to) setProject(next)
      },
      () => {
        if (wanted.current !== to) return
        wanted.current = project.to
        setCurrent(project.to)
      }
    )
  }
  useEffect(() => {
    const warm = () => Object.keys(LATER).forEach((to) => void fetchProject(to))
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(warm, 2000)
    return () => clearTimeout(timer)
  }, [])
  // The sticky header's glass refracts where the browser can run an SVG
  // filter on what is behind an element, which is Chromium alone; the
  // others keep the blurred glass (`html[data-refract]` in src/stage.css).
  // (The filter's picture of the bend needs the bar's size in pixels: as
  // a share of the bar it came out as noise.)
  const [bar, setBar] = useState<[number, number] | null>(null)
  useEffect(() => {
    if (!("userAgentData" in navigator)) return
    const el = document.querySelector<HTMLElement>(".stg-side > :first-child")
    if (!el) return
    const measure = () => setBar([el.offsetWidth, el.offsetHeight])
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    document.documentElement.dataset.refract = ""
    return () => {
      watch.disconnect()
      delete document.documentElement.dataset.refract
    }
  }, [])
  return (
    <div className="stg">
      {/* For the keyboard: past the lists to the work. Out of sight until
          it has focus. */}
      <a
        href="#stage"
        className="sr-only rounded-full bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to work
      </a>
      {bar && <GlassFilter width={bar[0]} height={bar[1]} />}
      <SpringLists value>
        <Side
          experiences={experiences}
          references={references}
          staged={STAGED}
          current={current}
          pick={pick}
        />
      </SpringLists>
      <main id="stage" tabIndex={-1} className="stg-main">
        <h1 className="sr-only">Leo Succar</h1>
        <Stage key={project.to} project={project} />
      </main>
    </div>
  )
}

// How far the glass bends what is under it, as a picture the filter reads:
// red is sideways and green up and down, mid gray is no bend. Nothing
// bends across most of the bar; toward its foot the page is drawn from
// higher and higher up, as through the rolled edge of a pane.
const BEND =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(128,128,128)"/><stop offset="0.5" stop-color="rgb(128,128,128)"/><stop offset="0.8" stop-color="rgb(128,96,128)"/><stop offset="0.93" stop-color="rgb(128,40,128)"/><stop offset="1" stop-color="rgb(128,0,128)"/></linearGradient></defs><rect width="8" height="64" fill="url(#g)"/></svg>`
  )

/**
 * The sticky header's glass (Leo, 2026-12-10: "i mean liquid glass like
 * this", a WebGL library's page: a pane that bends what is behind it at
 * its edge, with color fringes). Done as a filter on the backdrop: the
 * page behind the bar softened, then drawn three times, red, green, and
 * blue each bent a little further by `BEND`, and put back together, so
 * the page rolls and splits into colors as it goes under the bar's foot.
 */
function GlassFilter({ width, height }: { width: number; height: number }) {
  const channel = (scale: number, keep: string, out: string) => (
    <>
      <feDisplacementMap
        in="soft"
        in2="bend"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
      />
      <feColorMatrix type="matrix" values={keep} result={out} />
    </>
  )
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter
        id="stg-glass"
        x="0"
        y="0"
        width="100%"
        height="100%"
        colorInterpolationFilters="sRGB"
      >
        <feImage
          href={BEND}
          x="0"
          y="0"
          width={width}
          height={height}
          preserveAspectRatio="none"
          result="bend"
        />
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="soft" />
        {channel(70, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "r")}
        {channel(84, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "g")}
        {channel(98, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", "b")}
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  )
}
