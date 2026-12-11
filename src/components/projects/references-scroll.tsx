import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  SHEET,
  ShowMoreButton,
  useShowMore,
} from "@/components/projects/show-more"
import { cn } from "@/lib/utils"
import type { Reference } from "@/server/db/schema"

interface ReferencesScrollProps {
  references: Reference[]
  /** How many show before Show more; the Stage layout starts with one. */
  first?: number
}

export function ReferencesScroll({ references, first }: ReferencesScrollProps) {
  const { sectionRef, visible, toggle } = useShowMore(
    references,
    "references",
    first
  )

  return (
    <div id="references" ref={sectionRef} className={cn(SHEET, "pb-24")}>
      <div className="px-9 pb-6 md:px-12">
        <div className="font-semibold">References</div>
      </div>

      <div className="flex flex-col [&>*+*]:-mt-[0.5px]">
        {visible.map((reference) => (
          // A reference is not a row like the others: it has no hover and
          // no click of its own, and only the name is a link (Leo,
          // 2026-12-10: "they shouldnt hover and click (except the name
          // should still be a link to their linkedin)").
          <div key={reference.id} className="group/ref mx-3 md:mx-6">
            <div className="p-6">
              {/* The title and company are the small line under the name,
                  as a row's company is under its title (Leo, 2026-12-10:
                  "put this under the name"; they were at the name's
                  right). */}
              <div className="flex w-full flex-row items-center gap-3">
                <Avatar>
                  <AvatarFallback className="text-muted-foreground">
                    {reference.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <a
                    // The pointer anywhere on the reference underlines the name,
                    // a plain line (Leo, 2026-12-10: "remove dotted, just regular
                    // underline"), to say it is a link; with no pointer to hover
                    // (a phone) it is always underlined (Leo, 2026-12-10).
                    // On the name itself: the accent and a solid line.
                    className="self-start underline-offset-4 group-hover/ref:underline hover:text-tint [@media(hover:none)]:underline"
                    href={reference.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {reference.name}
                  </a>
                  <p className="ref-role text-xs text-pretty text-muted-foreground">
                    {[reference.title, reference.company]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
              {/* It starts under the name and ends on a column's edge, the
                  eleventh's (Leo, 2026-12-02, of the grid view: "ref quote
                  should span this many columns"; it was inset by the
                  avatar's width on the right too, and ended in a gutter).
                  A phone keeps that inset. */}
              {/* Under the pointer the quote comes up from the secondary
                  color to the text's (Leo, 2026-12-11: "hovering over a
                  ref should bring the quote to primary from secondary"). */}
              <p className="mt-2 max-w-cols-10 pl-9 text-muted-foreground transition-colors duration-150 ease-out group-hover/ref:text-foreground motion-reduce:transition-none max-md:pr-11">
                &#34;{reference.quote}&#34;
              </p>
            </div>
          </div>
        ))}
      </div>

      <ShowMoreButton toggle={toggle} />
    </div>
  )
}
