import { useRef } from "react"
import { useRouter } from "@tanstack/react-router"
import { prepare, wave } from "@/lib/wave"
import type { RecentWork } from "@/lib/recent-work"

type To = NonNullable<RecentWork["to"]>

/**
 * How a link opens a work's own page: in a wave over the whole page,
 * starting from the link (a Recent work row, the next project at the end of
 * another's last tab). The wave plays on the page (`#app`, as the theme
 * switch's does) while the router goes there, and the new page is taken
 * from its top. A click with a modifier key keeps its browser meaning (a
 * new tab, a new window).
 *
 * Put `open` on the link's click, `warm` on its pointer enter, and `ready`
 * on its pointer down, and give the link `preload="intent"`: the page is
 * fetched as soon as the pointer is on the link, with the posters of the
 * clips it opens with (`warmStrip`), which the wave's picture of that page
 * waits for, and the picture the wave starts from is taken as the pointer
 * goes down, not at the click (`prepare`), so the click has less to wait
 * for.
 */
export function useOpenWork() {
  const router = useRouter()
  const open = (e: React.MouseEvent<HTMLAnchorElement>, to: To) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    e.preventDefault()
    void wave(
      document.getElementById("app"),
      async () => {
        await router.navigate({ to })
        // A frame for the new page to be on screen before it is captured.
        await new Promise((done) => requestAnimationFrame(done))
        window.scrollTo({ top: 0, behavior: "instant" })
      },
      { source: e.currentTarget, focus: e.nativeEvent }
    )
  }
  const warmed = useRef(new Set<string>())
  const warm = (to: To) => {
    if (warmed.current.has(to)) return
    warmed.current.add(to)
    if (to === "/work/claude")
      void import("@/components/work/claude/media").then((m) => m.warmStrip())
    if (to === "/work/anthropic")
      void Promise.all([
        import("@/components/work/claude/media"),
        import("@/components/work/anthropic/media"),
      ]).then(([m, a]) => m.warmStrip(a.ANTHROPIC_MEDIA))
    if (to === "/work/stickers")
      void import("@/components/work/stickers/audit").then((m) =>
        m.warmSlides()
      )
    if (to === "/work/internal")
      // (The MacBook its overview's demo sits on.)
      new Image().src = "/work/internal/laptop.webp"
  }
  const ready = (e: React.PointerEvent) => {
    if (e.button === 0 && e.pointerType === "mouse")
      prepare(document.getElementById("app"))
  }
  return { open, warm, ready }
}
