import { Toast } from "@base-ui/react/toast"
import { useEffect, useSyncExternalStore } from "react"
import { POP_PILL, POP_PLACE } from "@/components/ui/pop"
import { cn } from "@/lib/utils"

/**
 * The site's toasts: a short note at the bottom center of the window saying
 * what a switch just did (Leo, 2026-11-21: the light switch, the waves
 * switch, the docs' theme dots, and their spacing switch). One shows at a
 * time: a new note sends the last one away. Each leaves after a couple of
 * seconds, sooner than Base UI's default, since it only confirms a change
 * already on screen. Screen readers hear it politely.
 *
 * The manager is the module's own, so a switch calls `notify` without a hook;
 * `Toaster` (in the `_site` layout) draws what it holds, in a portal outside
 * `#app`, so a wave playing over the page never pictures it, and above the
 * wave's canvas (z-index 2147483000), so the note shows while the wave that
 * carries the change is still playing. A note is the same pill as the
 * back-to-top button (`POP_PLACE` and `POP_PILL` in ./pop.ts, `.pop` in
 * src/styles.css), in the page's colors inverted; the button reads the
 * same manager (`useToastManager`) to rise above a note.
 */
export const toasts = Toast.createToastManager()

/** Says what just happened, in a few words. */
export function notify(title: string) {
  toasts.close()
  toasts.add({ title, timeout: 2400 })
}

/** The provider for `toasts`, with the place they are drawn. */
export function Toaster({ children }: { children?: React.ReactNode }) {
  return (
    <Toast.Provider toastManager={toasts}>
      {children}
      <Toast.Portal>
        <Toast.Viewport
          data-no-wave
          className={cn(POP_PLACE, "z-[2147483002]")}
        >
          <Notes />
          <Standing />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function Notes() {
  const { toasts: list } = Toast.useToastManager()
  return list.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection="down"
      className={cn(
        POP_PILL,
        "absolute bottom-0 bg-foreground text-background"
      )}
    >
      <Toast.Title />
    </Toast.Root>
  ))
}

/*
 * A standing note: the same pill, there for as long as a page asks for it
 * (Leo, 2026-12-02: "a permanent Work in progress toast on the projects
 * for now"; he had it taken off them later that day, so nothing shows
 * one at present). A page shows one by rendering `<StandingNote>`. It steps out
 * of a passing note's way, since one pill shows at a time, and comes back
 * when the note has gone. It takes no clicks: it rests over whatever the
 * page has at the bottom of the window.
 */
let standing: string | null = null
const watchers = new Set<() => void>()
const watch = (watcher: () => void) => {
  watchers.add(watcher)
  return () => void watchers.delete(watcher)
}
const stand = (title: string | null) => {
  standing = title
  watchers.forEach((watcher) => watcher())
}
const useStanding = () =>
  useSyncExternalStore(
    watch,
    () => standing,
    () => null
  )

/** Shows `title` as a standing note while this is on the page. */
export function StandingNote({ title }: { title: string }) {
  useEffect(() => {
    stand(title)
    return () => {
      if (standing === title) stand(null)
    }
  }, [title])
  return null
}

function Standing() {
  const title = useStanding()
  const { toasts: list } = Toast.useToastManager()
  if (!title) return null
  const away = list.length > 0
  return (
    <div
      role="status"
      data-away={away ? "" : undefined}
      className={cn(
        POP_PILL,
        "pop-standing pointer-events-none absolute bottom-0 bg-foreground text-background"
      )}
    >
      {title}
    </div>
  )
}

/**
 * Whether a note is showing (and not on its way out), a standing one
 * included: the back-to-top button rises above either.
 */
export function useToastShowing() {
  const { toasts: list } = Toast.useToastManager()
  const title = useStanding()
  return (
    Boolean(title) ||
    list.some((toast) => toast.transitionStatus !== "ending")
  )
}
