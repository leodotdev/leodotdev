import {
  FOOTER_DEMO,
  Footer,
  NAV_DEMO,
  Prefooter,
  SiteNavigation,
} from "@/components/work/anthropic/pages/organisms-site"
import {
  SkeletonHero,
  SkeletonPosts,
} from "@/components/work/anthropic/pages/organisms-site/skeleton"
import { DemoCursor } from "@/components/work/claude/demo-cursor"
import { Resizable } from "@/components/work/claude/resizable"
import { Specimen } from "@/components/work/claude/ui"
import type { DemoStep } from "@/components/work/claude/demo-cursor"

// Anthropic.com's header and footer on one page in a browser's window
// (Leo, 2026-12-09: "header & footer should be in 1 preview"; they were
// two of the docs' figures, one under the other): the real header at the
// top, its menus, its search, and its expanded menu opening over a
// skeleton of a page, and at the page's end the two calls and the footer,
// which are Slate whatever theme is picked, as on the site. The Stage
// names the two at its top left (`stops`) and scrolls down the page as the
// demo cursor gets to the footer. The steps are the docs' own, without the
// grips and the phone's round (the window keeps its width here) and
// without the footer figure's own window, which this page does not have.

export const SITE_STOPS = ["Header", "Footer"]

const grip = (step: DemoStep) => step.on.includes("cds-resize-grip")
const wide = <T,>(steps: Array<T & DemoStep>) => {
  const narrow = steps.findIndex(grip)
  return narrow < 0 ? steps : steps.slice(0, narrow)
}

const STEPS: Array<DemoStep> = [
  { on: ".ads-nav-bar", idle: true, at: [0.5, 0.5], rest: 300, stop: "Header" },
  ...wide(NAV_DEMO).map(({ note: _note, ...step }) => step),
  {
    on: ".stg-site-end .ads-prefooter",
    idle: true,
    at: [0.5, 0.3],
    rest: 400,
    stop: "Footer",
  },
  // (Whatever the header had open is shut before the footer's turn: a
  // press on the Footer's name can come while the expanded menu is out.)
  { on: ".ads-xnav-close", click: "close", rest: 200 },
  { on: ".ads-nav-search-close", click: true, rest: 200 },
  ...wide(FOOTER_DEMO).filter((step) => step.on !== ".ads-demo-window"),
]

export function SitePage() {
  return (
    <Specimen figure>
      <DemoCursor steps={STEPS}>
        <Resizable
          label="Page width"
          min={390}
          bleed
          sizes={[
            ["Desktop"],
            ["Laptop", 1399],
            ["Tablet", 1099],
            ["Mobile", 639],
          ]}
          className="ads-demo-nav-figure stg-site"
        >
          <SiteNavigation>
            <div className="ads-demo-skel-under">
              <SkeletonHero />
              <SkeletonPosts />
            </div>
            <div className="ads stg-site-end" data-theme="slate">
              <Prefooter variant="media" />
              <Prefooter variant="signoff" />
              <Footer />
            </div>
          </SiteNavigation>
        </Resizable>
      </DemoCursor>
    </Specimen>
  )
}
