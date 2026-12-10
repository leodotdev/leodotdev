import { createFileRoute } from "@tanstack/react-router"
import { StageHome } from "@/components/stage/side"
import { getHomePage } from "@/server/content"

// /projects used to be the home page (/ redirected here with a permanent 308,
// which browsers cache). It keeps rendering the same page, rather than
// redirecting back to /, so a cached 308 can't cause a redirect loop.
// Search engines are pointed at / through the canonical link.
export const Route = createFileRoute("/_site/projects/")({
  loader: () => getHomePage(),
  head: () => ({ links: [{ rel: "canonical", href: "https://leo.dev/" }] }),
  component: ProjectsPage,
})

function ProjectsPage() {
  const { experiences, references } = Route.useLoaderData()
  return <StageHome experiences={experiences} references={references} />
}
