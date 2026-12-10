import { createFileRoute } from "@tanstack/react-router"
import { StagePage } from "@/components/stage/page"
import { getHomePage } from "@/server/content"

// leo.dev/work: the Stage page (Leo, 2026-12-09: "make /stage the new
// /work entirely"): the lists in a column, Recent Work among them, and the
// Stage playing the picked project beside it. Until then it was the home
// page plus the Recent Work section. The link is unlisted (nothing on the
// site points here and search engines are told not to index it), not
// private: anyone who has it sees it.
export const Route = createFileRoute("/_site/work/")({
  loader: () => getHomePage(),
  head: () => ({
    meta: [{ title: "Leo Succar" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: "https://leo.dev/" }],
  }),
  component: WorkPage,
})

function WorkPage() {
  return <StagePage {...Route.useLoaderData()} />
}
