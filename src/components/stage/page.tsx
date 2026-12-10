import { useEffect, useState } from "react"
import { SpringLists } from "@/components/projects/show-more"
import { ANTHROPIC } from "@/components/stage/anthropic"
import { CLAUDE } from "@/components/stage/claude"
import { Side } from "@/components/stage/side"
import { Stage } from "@/components/stage/stage"
import { STICKERS } from "@/components/stage/stickers"
import type { getHomePage } from "@/server/content"

type PageData = Awaited<ReturnType<typeof getHomePage>>

// The Stage page (Leo, 2026-12-09, from a sketch): the home page's lists
// in a column at the left, and at the right the Stage, which plays the
// picked work as a timeline of segments with its writing underneath. It is
// leo.dev/work since that evening ("make /stage the new /work entirely"),
// and /stage, where it was built, still shows it.

// (In the Recent Work list's order.)
const PROJECTS = [ANTHROPIC, CLAUDE, STICKERS]

export function StagePage({ experiences, references }: PageData) {
  // The most recent work the Stage can play is picked to start with.
  const [current, setCurrent] = useState(PROJECTS[0].to)
  const project = PROJECTS.find((p) => p.to === current) ?? PROJECTS[0]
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
      {bar && <GlassFilter width={bar[0]} height={bar[1]} />}
      <SpringLists value>
        <Side
          experiences={experiences}
          references={references}
          staged={PROJECTS.map((p) => p.to)}
          current={current}
          pick={setCurrent}
        />
      </SpringLists>
      <main className="stg-main">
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
