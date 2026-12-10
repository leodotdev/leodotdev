import { createFileRoute } from "@tanstack/react-router"
import { StageHome } from "@/components/stage/side"
import { getHomePage } from "@/server/content"

// The home page at leo.dev/.
export const Route = createFileRoute("/_site/")({
  loader: () => getHomePage(),
  component: Home,
})

function Home() {
  const { experiences, references } = Route.useLoaderData()
  return <StageHome experiences={experiences} references={references} />
}
