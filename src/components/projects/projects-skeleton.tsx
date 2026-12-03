import { ResumeButtons } from "@/components/projects/experience-client"
import { HeroSection } from "@/components/projects/hero-section"
import { RecentWorkSection } from "@/components/projects/recent-work"
import { Separator } from "@/components/ui/separator"
import { Skel, SkelLine } from "@/components/ui/skel"
import { cn } from "@/lib/utils"

// The home page while its lists are fetched (`/`, `/projects`, and `/work`
// with `recentWork`): the page as `HomePage` lays it out, with everything
// that does not wait on the fetch drawn for real (the header, the Recent
// work list, which is written by hand, the sections' names, the résumé
// buttons) and three rows of each list as quiet bars. The rows are the
// lists' own boxes (`ROW`, `RowContent`, and the references' row), so the
// page does not move when the lists arrive.

// A row's words wrap on a phone, so each cell is given twice: its one line
// from 768px (`wide`), and its lines below that (`narrow`), as the first
// three rows of each list wrap there today. A row is then as tall as the
// row it stands for at either size.
type Cell = { wide: Array<number | string>; narrow: Array<number | string> }

/** The first three Experience rows: title, detail, company, and when. */
const EXPERIENCE: Array<Record<"title" | "detail" | "name" | "when", Cell>> = [
  {
    title: { wide: [208], narrow: [152, 68] },
    detail: { wide: [468], narrow: [124, 146, 182] },
    name: { wide: [196], narrow: [52, 68, 72] },
    when: { wide: [126], narrow: [44, 58] },
  },
  {
    title: { wide: [184], narrow: [184] },
    detail: { wide: [353], narrow: [182, 168] },
    name: { wide: [140], narrow: [42, 44, 48] },
    when: { wide: [98], narrow: [44, 30] },
  },
  {
    title: { wide: [132], narrow: [132] },
    detail: { wide: [367], narrow: [190, 160] },
    name: { wide: [40], narrow: [38] },
    when: { wide: [126], narrow: [44, 58] },
  },
]

/** A paragraph of `lines` lines with a ragged right edge and a short last one. */
const RAG = ["100%", "96%", "100%", "93%", "98%", "100%", "95%"]
const paragraph = (lines: number, last: string) =>
  Array.from({ length: lines }, (_, n) =>
    n === lines - 1 ? last : RAG[n % RAG.length]
  )

/** The first three references: name, who they are, and what they said. */
const REFERENCES: Array<Record<"name" | "who" | "quote", Cell>> = [
  {
    name: { wide: [72], narrow: [72] },
    who: { wide: [236], narrow: [196, 38] },
    quote: { wide: paragraph(7, "70%"), narrow: paragraph(20, "64%") },
  },
  {
    name: { wide: [96], narrow: [96] },
    who: { wide: [264], narrow: [170, 92] },
    quote: { wide: paragraph(8, "11%"), narrow: paragraph(21, "38%") },
  },
  {
    name: { wide: [104], narrow: [104] },
    who: { wide: [212], narrow: [176] },
    quote: { wide: paragraph(4, "52%"), narrow: paragraph(10, "52%") },
  },
]

/** A cell's lines, one set from 768px and the other below it. */
function Lines({
  cell,
  small,
  end,
}: {
  cell: Cell
  small?: boolean
  /** Set against the right, as the row's right side is. */
  end?: boolean
}) {
  return (["wide", "narrow"] as const).map((size) => (
    <div
      key={size}
      className={cn(
        "min-w-0 flex-col",
        end && "items-end",
        size === "wide" ? "flex max-md:hidden" : "flex md:hidden"
      )}
    >
      {cell[size].map((width, n) => (
        <SkelLine key={n} small={small} width={width} />
      ))}
    </div>
  ))
}

const ROW_BOX = "rounded-[20px] border border-transparent md:mx-6"

function ShowMoreSkeleton() {
  return (
    <div className="flex justify-center px-6 pt-8 md:px-12">
      <Skel className="h-[38px] w-[108px] rounded-full [corner-shape:round]" />
    </div>
  )
}

export function ProjectsSkeleton({
  recentWork = false,
}: {
  recentWork?: boolean
}) {
  return (
    <div className="flex flex-col" aria-busy>
      <div className="flex flex-col gap-12 pb-24">
        <HeroSection />

        <Separator bleed />

        {recentWork && (
          <>
            <RecentWorkSection />

            <Separator bleed />
          </>
        )}

        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 pb-6 md:px-12">
            <div className="font-semibold">Experience</div>
            <ResumeButtons />
          </div>
          <div className="flex flex-col [&>*+*]:-mt-[0.5px]">
            {EXPERIENCE.map((row, n) => (
              <div key={n} className={ROW_BOX}>
                <div className="flex w-full items-center justify-between gap-4 p-6">
                  <div className="flex min-w-0 flex-row items-center gap-3">
                    <Skel className="h-8 w-8 shrink-0 rounded-md" />
                    <div className="flex min-w-0 flex-col gap-1">
                      <Lines cell={row.title} />
                      <Lines small cell={row.detail} />
                    </div>
                  </div>
                  <div className="flex max-w-[45%] flex-col items-end gap-1 md:max-w-none md:shrink-0">
                    <Lines end cell={row.name} />
                    <Lines small end cell={row.when} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <ShowMoreSkeleton />
        </div>

        <Separator bleed />

        <div>
          <div className="px-6 pb-6 md:px-12">
            <div className="font-semibold">References</div>
          </div>
          <div className="flex flex-col [&>*+*]:-mt-[0.5px]">
            {REFERENCES.map((row, n) => (
              <div key={n} className={ROW_BOX}>
                <div className="p-6">
                  <div className="flex w-full items-center justify-between gap-6">
                    <div className="flex shrink-0 flex-row items-center gap-3">
                      <Skel className="h-8 w-8 shrink-0 rounded-full [corner-shape:round]" />
                      <Lines cell={row.name} />
                    </div>
                    <Lines end cell={row.who} />
                  </div>
                  <div className="mt-2 max-w-cols-10 pl-11 max-md:pr-11">
                    <Lines cell={row.quote} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <ShowMoreSkeleton />
        </div>
      </div>
    </div>
  )
}

/** `/work`'s: the same, with the Recent work list. */
export function WorkSkeleton() {
  return <ProjectsSkeleton recentWork />
}
