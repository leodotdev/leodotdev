import { createFileRoute } from "@tanstack/react-router"
import { BackButton } from "@/components/BackButton"
import { Navigation } from "@/components/Navigation"
import { ThemeProvider } from "@/components/work/claude/ui"
import { Thread } from "@/components/work/thread/thread"

// leo.dev/work/claude-thread: the Claude.com project again, in another
// format entirely (Leo, 2026-12-08): the whole thing is an iMessage group
// text in which he is asked what the project is about, and his work is the
// attachments, each opening its live demo. A copy beside /work/claude, which
// is as it was; unlisted, and nothing links to it yet.

export const Route = createFileRoute("/_site/work/claude-thread")({
  head: () => ({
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
      <Navigation className="pb-12">
        <BackButton to="/work" label="Back to work" />
      </Navigation>
      <main data-no-wave>
        <h1 className="sr-only">Claude.com Design System &amp; Web Design</h1>
        <Thread />
      </main>
    </ThemeProvider>
  )
}
