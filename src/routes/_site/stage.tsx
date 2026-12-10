import { createFileRoute } from "@tanstack/react-router"
import { StagePage } from "@/components/stage/page"
import { getHomePage } from "@/server/content"

// leo.dev/stage: where the Stage page was built. It is /work now
// (work.index.tsx); this address still shows the same page, and tells
// search engines not to index it.
export const Route = createFileRoute("/_site/stage")({
  loader: () => getHomePage(),
  head: () => ({
    meta: [{ title: "Leo Succar" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: "https://leo.dev/" }],
  }),
  component: Page,
})

function Page() {
  return <StagePage {...Route.useLoaderData()} />
}
