import { createFileRoute } from "@tanstack/react-router"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { ThemeProvider } from "@/components/work/claude/ui"
import { Thread } from "@/components/work/thread/thread"
import imessageCss from "@/imessage.css?url"
import { needCss } from "@/lib/need-css"

// leo.dev/work/claude-thread: the Claude.com project again, in another
// format entirely (Leo, 2026-12-08): the whole thing is an iMessage group
// text in which he is asked what the project is about, and his work is the
// attachments, each opening its live demo. A copy beside /work/claude, which
// is as it was; unlisted, and nothing links to it yet.

export const Route = createFileRoute("/_site/work/claude-thread")({
  // This project's own stylesheet, which no other page loads.
  beforeLoad: () => needCss(imessageCss),
  head: () => ({
    links: [{ rel: "stylesheet", href: imessageCss }],
    meta: [
      { title: "Claude.com Design System & Web Design · Leo Succar" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
})

function Page() {
  return (
    <ThemeProvider>
      {/* From a tablet up the page is one window tall and does not scroll:
          the thread is in a phone under the header, and scrolls in it. */}
      <div className="md:flex md:h-svh md:flex-col md:overflow-hidden">
        <Navigation className="pb-12">
          <BackButton to="/work" label="Back to work" />
        </Navigation>
        <main
          data-no-wave
          className="md:flex md:min-h-0 md:flex-1 md:justify-center md:pb-12"
        >
          <h1 className="sr-only">Claude.com Design System &amp; Web Design</h1>
          <Thread />
        </main>
      </div>
    </ThemeProvider>
  )
}
