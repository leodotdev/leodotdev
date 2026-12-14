import { createFileRoute } from "@tanstack/react-router"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { INTRO } from "@/components/work/intro"
import { MarkGrid } from "@/components/work/marks/grid"
import { OtherProjects } from "@/components/work/next-project"
import marksCss from "@/marks.css?url"
import { needCss } from "@/lib/need-css"

// leo.dev/work/marks: the logos Leo designed at Facebook for the services
// its infrastructure teams used (Leo, 2026-12-03: "another work project to
// start making", with the Figma file `xpitdOFBzGRO5K7ELq4cCj`). What he
// said of it, which is all the page's copy
// may say of his part: "a large batch of logos for internal tools so they
// all look more familiar more part of a family more like a suite of tools
// or families of tools"; "these are some of the suite of services internal
// teams used. these became the internal products' app logos"; and that
// Core/Blue/60 "should be the main blue for all of them". Unlisted, like
// /work. A first version: the introduction, then the family as one large
// grid, each mark a vector with its product's name and, where the file has
// its iterations, a play button (src/components/work/marks/). The
// products' names are hidden, on the page and in the source: they are
// Facebook's internal tools (Leo: "hide the names and say why they are
// hidden"). The file's second page is not on the page yet, and nor are
// the marks that are only in its iteration rows.

export const Route = createFileRoute("/_site/work/marks")({
  // This project's own stylesheet, which no other page loads.
  beforeLoad: () => needCss(marksCss),
  head: () => ({
    links: [{ rel: "stylesheet", href: marksCss }],
    meta: [
      { title: "Internal Tools Logo Design · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MarksWork,
})

const FACTS: Array<[label: string, value: React.ReactNode]> = [
  ["My Role", "Designer"],
  ["Company", "Facebook"],
  ["Team", "Core Systems"],
  // (His years there, from the résumé: the file does not date the work.)
  ["Years", "2018–'20"],
]

function MarksWork() {
  return (
    <>
      <Navigation className="rule-b pb-12">
        <BackButton to="/work" label="Back to work" />
      </Navigation>

      {/* `data-accent`: these pages wear the project's own accent
          (src/styles.css). */}
      <div data-no-wave data-accent="marks" className="contents">
        <div className="bleed border-b bg-gray-6">
          <header className={INTRO.header}>
            <div className={INTRO.lead}>
              <h1 className={INTRO.title}>Internal Tools Logo Design</h1>
              <p className={INTRO.text}>
                Facebook’s internal teams work with a suite of services, and
                each one is a product in its own right. I designed a large batch
                of logos for them as one family, so that the tools look familiar
                beside each other and read as a suite. They became the products’
                app logos.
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

        {/* (No padding on top: the grid's bar has its own, as the other
            projects' bars do.) */}
        <main className="bleed bg-background pb-12 [--bleed-pad:36px] md:[--bleed-pad:48px]">
          <MarkGrid />
          <OtherProjects after="/work/marks" />
        </main>
      </div>
    </>
  )
}
