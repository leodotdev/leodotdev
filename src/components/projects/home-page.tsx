import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { ExperienceClient } from "@/components/projects/experience-client"
import { HeroSection } from "@/components/projects/hero-section"
import { ProjectsWrapper } from "@/components/projects/projects-wrapper"
import { RecentWorkSection } from "@/components/projects/recent-work"
import { ReferencesScroll } from "@/components/projects/references-scroll"
// import { ProjectsClient } from "@/components/projects/projects-client"
import type { getHomePage } from "@/server/content"

type PageData = Awaited<ReturnType<typeof getHomePage>>

/**
 * A section of the home page together with everything after it, as one
 * sheet for the Show more wave (`useShowMore`): it has the page's
 * background, is as wide as the window (`bleed`), starts at the line above
 * its section, and runs to the end of the page.
 *
 * The wave needs a box with a background to cross it as one sheet (Leo,
 * 2026-12-01: "should be on the section, like tabs, not on each element"),
 * and one whose picture is the same size before and after: a list that
 * grows pushes down what is under it, and the wave's picture of a section
 * alone stayed as short as the section had been, so the wave was cut off
 * where the new rows began, over a blank ("almost there, the effect gets
 * clipped"). A sheet that runs on down the page is pictured from its top to
 * the window's bottom either way, like a docs tab's section. The sheets are
 * nested, each section's inside the one before it.
 */
function Sheet({
  last,
  children,
}: {
  /**
   * The page's last sheet ends with 96px, not 48px: at the bottom of the
   * page its Show more button then rests clear above the back-to-top pill
   * (Leo, 2026-12-01: the two collided there).
   */
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      data-wave-sheet
      className={cn(
        "bleed -my-12 flex flex-col gap-12 bg-background pt-12",
        last ? "pb-24" : "pb-12"
      )}
    >
      {children}
    </div>
  )
}

/**
 * The home page, rendered at `/` and (for old links) at `/projects`. `/work`
 * renders it with `recentWork`, which adds the "Recent work" section.
 */
export function HomePage({
  experiences,
  references,
  recentWork = false,
}: PageData & { recentWork?: boolean }) {
  const rest = (
    <Sheet>
      <ExperienceClient experiences={experiences} />

      <Separator bleed />

      <Sheet last>
        <ReferencesScroll references={references} />
      </Sheet>
    </Sheet>
  )
  return (
    <ProjectsWrapper>
      <div className="flex flex-col">
        {/* Top group: hero through references. Each section is in a sheet
            with everything after it (`Sheet`, below), for the Show more
            wave. */}
        <div className="flex flex-col gap-12 pb-12">
          <HeroSection />

          <Separator bleed />

          {recentWork ? (
            <Sheet>
              <RecentWorkSection />

              <Separator bleed />

              {rest}
            </Sheet>
          ) : (
            rest
          )}
        </div>

        {/* Book Shelf section hidden for now
          <Separator />

          <div id="books">
            <div className="px-6 pb-12 md:px-12">
              <div className="font-semibold">Book Shelf</div>
              <div className="text-muted-foreground">
                Books I keep coming back to.
              </div>
            </div>
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex gap-4 px-6 pb-4 md:px-12">
                {books.map((book) => (
                  <a
                    key={book.id}
                    href={book.url || undefined}
                    target={book.url ? "_blank" : undefined}
                    className="group flex w-24 shrink-0 flex-col gap-2"
                    title={`${book.name}${book.author ? ` — ${book.author}` : ""}`}
                  >
                    {book.image ? (
                      <div className="relative h-36 w-24 overflow-hidden rounded-md bg-secondary outline outline-1 -outline-offset-1 outline-border">
                        <img
                          {...imageProps(book.image, { maxWidth: 384 })}
                          sizes="96px"
                          alt={book.name}
                          className="absolute inset-0 h-full w-full object-cover transition-transform group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="flex h-36 w-24 items-center justify-center rounded-md bg-secondary text-muted-foreground outline outline-1 -outline-offset-1 outline-border">
                        {book.name?.charAt(0) || "?"}
                      </div>
                    )}
                    <div className="flex flex-col">
                      <div className="truncate">{book.name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {book.author}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>
          */}

        {/* Projects section hidden for now (also restore the import above,
              add `projects` to getHomePage in src/server/content.ts, and pass
              it through both routes as a `projects` prop)
          <ProjectsClient projects={projects} />
          */}

        {/* "Built using" footer hidden for now. (Framed footer; gains a
              top border in grid mode, where the projects section above it is
              borderless/full-bleed.)
          <div className="border-x pt-12 [.projects-grid_&]:border-t">
          <div className="flex flex-col gap-4 p-6 md:p-12">
            <div className=" text-muted-foreground">
              Built using{" "}
              <a
                className="underline decoration-dotted hover:text-tint hover:decoration-solid"
                target="_blank"
                href="https://tailwindcss.com/"
              >
                TailwindCSS
              </a>
              ,{" "}
              <a
                className="underline decoration-dotted hover:text-tint hover:decoration-solid"
                target="_blank"
                href="https://ui.shadcn.com/"
              >
                Shadcn UI
              </a>{" "}
              +{" "}
              <a
                className="underline decoration-dotted hover:text-tint hover:decoration-solid"
                target="_blank"
                href="https://base-ui.com/"
              >
                Base UI
              </a>
              , and{" "}
              <a
                className="underline decoration-dotted hover:text-tint hover:decoration-solid"
                target="_blank"
                href="https://workers.cloudflare.com/"
              >
                Cloudflare
              </a>
              .
            </div>
          </div>
          </div>
          */}
      </div>
    </ProjectsWrapper>
  )
}
