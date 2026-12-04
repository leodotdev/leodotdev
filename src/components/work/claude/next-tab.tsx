import { useEffect, useSyncExternalStore } from "react"
import { Link, useLocation } from "@tanstack/react-router"
import type { LinkProps } from "@tanstack/react-router"

type Next = LinkProps & { name: string }

// The next tab of the page showing, for the pill beside Back to top.
let current: Next | null = null
const listeners = new Set<() => void>()
const set = (next: Next | null) => {
  current = next
  for (const tell of listeners) tell()
}

/** The next tab of the page showing, if it leads to one (`NextTab`). */
export function useNextTab() {
  return useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => listeners.delete(tell)
    },
    () => current,
    () => null
  )
}

/**
 * The end of a tab's page: the way to the next tab. A work project's tabs
 * are a sequence, so each page leads to the next, the overview included
 * (Leo, 2026-11-23: "the bottom of overview should offer next like other
 * tabs"); the last tab leads to the next projects instead (`OtherProjects`).
 *
 * It is a pill beside Back to top, at the bottom of the window, coming up
 * with it (`BackToTop`; Leo, 2026-12-04: "instead of this, make a toast
 * alongside back to top to go to next"); until then it was a link at the
 * right under a rule. Here it leaves the page room to end clear above the
 * pills. On /work/plasmic, whose stage holds the bottom of the window and
 * which has no Back to top, it is still that link.
 */
export function NextTab({ name, ...link }: Next) {
  const { pathname } = useLocation()
  const stage = /^\/work\/plasmic(\/|$)/.test(pathname)
  const key = JSON.stringify([name, link.to, link.params])
  useEffect(() => {
    if (stage) return
    set({ name, ...link })
    return () => set(null)
    // (The link is the same while its name, address, and params are.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, stage])
  if (!stage) return <div aria-hidden className="h-16" />
  return (
    <div className="rule-t flex justify-end pt-6">
      <Link {...link} className="group/item flex flex-col items-end gap-1">
        <span className="text-xs text-muted-foreground">Next</span>
        <span className="underline decoration-dotted group-hover/item:text-tint group-hover/item:decoration-solid">
          {name}
        </span>
      </Link>
    </div>
  )
}
