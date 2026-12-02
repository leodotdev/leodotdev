import { BackButtonStill } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { Skel, SkelLine } from "@/components/ui/skel"

// A project's page (`/projects/$slug`) while it is fetched: the page as its
// route lays it out, with the header drawn for real (its Back button
// standing still: the page's own comes in after) and the project's parts as
// quiet bars and blocks in their places: its name over its client, year,
// and kind, the link to the next project, the description, the picture,
// the grid of smaller pictures, the text, and the two links at the end.

const PARAGRAPH = ["100%", "100%", "97%", "62%"]

export function ProjectSkeleton() {
  return (
    <div aria-busy>
      <Navigation className="rule-b pb-12">
        <BackButtonStill />
      </Navigation>

      <div className="mx-auto px-6 py-12 md:px-12">
        <div className="mb-8">
          <div className="flex items-start justify-between gap-12">
            <div className="min-w-0">
              {/* The headline: a 40px line (the 32px size). */}
              <SkelLine width={320} className="mb-3 h-10" />
              <SkelLine width={272} />
            </div>
            {/* The next project: a 40px picture, two lines, and an arrow in
                a card. */}
            <Skel className="h-[58px] w-56 shrink-0 rounded-xl" />
          </div>
        </div>

        <div className="mb-8 max-w-3xl">
          {PARAGRAPH.slice(0, 3).map((width, n) => (
            <SkelLine key={n} width={n === 2 ? "70%" : width} />
          ))}
        </div>

        <Skel className="mb-8 aspect-[16/10] w-full rounded-lg" />

        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <Skel key={n} className="aspect-[4/3] rounded-lg" />
          ))}
        </div>

        <div className="mb-12 flex max-w-3xl flex-col gap-8">
          {[0, 1].map((p) => (
            <div key={p}>
              {PARAGRAPH.map((width, n) => (
                <SkelLine key={n} width={width} />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-16">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Skel className="h-[114px] rounded-xl" />
            <Skel className="h-[114px] rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
