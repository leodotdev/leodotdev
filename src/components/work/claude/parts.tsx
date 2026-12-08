import { createContext, useContext, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * A chapter made of parts (Leo, 2026-12-07: "i'd like to have a shallower
 * tree, there are too many sub sections, i'd like to better group
 * everything, all too long right now", then, of the parts showing one at a
 * time or stacked: "lets do this: As types"). What used to be a chapter of
 * its own is a part of a chapter that gathers a few: the parts are named in
 * a row under the chapter's name, the one showing marked, and a press on
 * another shows it in its place. Only the part showing is on the page, so
 * the chapter is as tall as that part and the tab is a few chapters long.
 * The one line under the names is the part's own.
 *
 * Nothing changes the part but the visitor: a part coming in changes the
 * chapter's height, which is theirs to ask for and not a demo cursor's.
 *
 * A part keeps the address it had as a chapter (`#footer`): arriving there
 * shows it and lands on its chapter.
 */
export type Part = {
  slug: string
  title: string
  summary: string
  /** Older addresses that lead here. */
  also?: Array<string>
}

// Inside a part, a block has no name or caption of its own (`Section`):
// the tree is the tab, its chapters, and their parts.
const Flat = createContext(false)
export const useFlat = () => useContext(Flat)
/** For a part shown on its own somewhere else (the thread project's demos). */
export const FlatProvider = Flat.Provider

export function Parts({
  title,
  parts,
  live,
}: {
  title: string
  parts: Array<Part>
  live: Record<string, (() => React.ReactNode) | undefined>
}) {
  const [at, setAt] = useState(0)
  const body = useRef<HTMLDivElement>(null)
  const land = useRef(false)

  // Arriving at a part's address shows it and lands on its chapter.
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const i = id
        ? parts.findIndex((p) => p.slug === id || p.also?.includes(id))
        : -1
      if (i < 0) return
      land.current = true
      setAt(i)
    }
    go()
    window.addEventListener("hashchange", go)
    return () => window.removeEventListener("hashchange", go)
  }, [parts])
  useEffect(() => {
    if (!land.current) return
    land.current = false
    body.current
      ?.closest("article")
      ?.scrollIntoView({ behavior: "instant", block: "start" })
  }, [at])

  const part = parts[at]
  const Live = live[part.slug]
  return (
    <>
      <div className="flex flex-col gap-1 pb-6">
        <h2 className="font-semibold">{title}</h2>
        <div
          role="group"
          data-parts=""
          aria-label={`${title}, its parts`}
          className="flex flex-wrap gap-x-4 text-xs"
        >
          {parts.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={cn(
                "py-1 transition-colors",
                i === at
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.title}
            </button>
          ))}
        </div>
        <p className="max-w-cols-11 text-xs text-pretty text-muted-foreground">
          {part.summary}
        </p>
      </div>
      <Flat.Provider value>
        <div ref={body} key={part.slug}>
          {Live && <Live />}
        </div>
      </Flat.Provider>
    </>
  )
}

/**
 * The chapters of a tab, from its topics: a set gathers the topics it names
 * into one chapter, at the place of its first, and the rest stay chapters.
 */
export function gather<T extends Part & { group: string }>(
  topics: Array<T>,
  sets: Array<{
    title: string
    summary: string
    parts: Array<string>
    /** A part's name in the row, where its topic's own is the chapter's. */
    names?: Record<string, string>
  }>
): Array<T & { parts?: Array<T> }> {
  const out: Array<T & { parts?: Array<T> }> = []
  for (const topic of topics) {
    const set = sets.find((s) => s.parts.includes(topic.slug))
    if (!set) out.push(topic)
    else if (set.parts[0] === topic.slug)
      out.push({
        ...topic,
        title: set.title,
        summary: set.summary,
        parts: set.parts.flatMap((slug) => {
          const t = topics.find((x) => x.slug === slug)
          return t ? [{ ...t, title: set.names?.[slug] ?? t.title }] : []
        }),
      })
  }
  return out
}
